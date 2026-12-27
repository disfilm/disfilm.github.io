package com.disfilm.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Lets the user open Disfilm in its TWA or in any installed app that handles
 * HTTPS browser navigation (including Opera Mini when installed).
 */
public class BrowserChooserActivity extends Activity {
    private static final String DISFILM_URL = "https://disfilm.github.io/";

    private static final class BrowserOption {
        final String packageName;
        final String label;

        BrowserOption(String packageName, String label) {
            this.packageName = packageName;
            this.label = label;
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        showBrowserChooser();
    }

    private void showBrowserChooser() {
        List<BrowserOption> browsers = findBrowsers();
        List<String> labels = new ArrayList<>();
        labels.add("Disfilm uygulaması (tam ekran)");

        for (BrowserOption browser : browsers) {
            labels.add(browser.label);
        }

        if (browsers.isEmpty()) {
            labels.add("Yüklü tarayıcı bulunamadı");
        }

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setTitle("Disfilm'i nasıl açmak istersiniz?")
                .setItems(labels.toArray(new String[0]), (d, which) -> {
                    if (which == 0) {
                        openTwa();
                    } else if (which - 1 < browsers.size()) {
                        openInBrowser(browsers.get(which - 1));
                    }
                })
                .setOnCancelListener(d -> finish())
                .create();
        dialog.setCanceledOnTouchOutside(false);
        dialog.show();
    }

    private List<BrowserOption> findBrowsers() {
        Intent query = new Intent(Intent.ACTION_VIEW, Uri.parse(DISFILM_URL));
        query.addCategory(Intent.CATEGORY_BROWSABLE);

        PackageManager packageManager = getPackageManager();
        List<ResolveInfo> handlers =
                packageManager.queryIntentActivities(query, PackageManager.MATCH_DEFAULT_ONLY);

        Map<String, BrowserOption> unique = new LinkedHashMap<>();
        for (ResolveInfo info : handlers) {
            if (info.activityInfo == null) {
                continue;
            }
            String packageName = info.activityInfo.packageName;
            if (packageName == null || packageName.equals(getPackageName())) {
                continue;
            }

            CharSequence appLabel = info.loadLabel(packageManager);
            String label = appLabel == null ? packageName : appLabel.toString();
            unique.putIfAbsent(packageName, new BrowserOption(packageName, label));
        }

        List<BrowserOption> result = new ArrayList<>(unique.values());
        Collections.sort(result, (left, right) ->
                left.label.compareToIgnoreCase(right.label));
        return result;
    }

    private void openTwa() {
        Intent intent = new Intent(this, DisfilmTwaLauncherActivity.class);
        try {
            startActivity(intent);
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, "Disfilm uygulama ekranı açılamadı.",
                    Toast.LENGTH_LONG).show();
        }
        finish();
    }

    private void openInBrowser(BrowserOption browser) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(DISFILM_URL));
        intent.addCategory(Intent.CATEGORY_BROWSABLE);
        intent.setPackage(browser.packageName);
        try {
            startActivity(intent);
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, browser.label + " açılamadı.",
                    Toast.LENGTH_LONG).show();
        }
        finish();
    }
}
