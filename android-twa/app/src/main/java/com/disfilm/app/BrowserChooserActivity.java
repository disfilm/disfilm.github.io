package com.disfilm.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.pm.ServiceInfo;
import android.content.pm.ApplicationInfo;
import android.content.IntentFilter;
import android.os.Bundle;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Chooses only installed browsers that advertise Trusted Web Activity support. */
public class BrowserChooserActivity extends Activity {
    private static final String TWA_CATEGORY =
            "androidx.browser.trusted.category.TrustedWebActivities";

    private static final class ProviderOption {
        final String packageName;
        final String label;
        final String launcherAlias;

        ProviderOption(String packageName, String label, String launcherAlias) {
            this.packageName = packageName;
            this.label = label;
            this.launcherAlias = launcherAlias;
        }
    }

    private static final Map<String, String> PROVIDER_ALIASES = new LinkedHashMap<>();
    static {
        PROVIDER_ALIASES.put("com.android.chrome", ".ChromeTwaLauncherActivity");
        PROVIDER_ALIASES.put("org.mozilla.firefox", ".FirefoxTwaLauncherActivity");
        PROVIDER_ALIASES.put("com.opera.browser", ".OperaTwaLauncherActivity");
        PROVIDER_ALIASES.put("com.opera.mini.native", ".OperaMiniTwaLauncherActivity");
        PROVIDER_ALIASES.put("org.torproject.torbrowser", ".TorTwaLauncherActivity");
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        showProviderChooser();
    }

    private void showProviderChooser() {
        List<ProviderOption> providers = findTwaProviders();
        List<String> labels = new ArrayList<>();
        labels.add("Otomatik TWA sağlayıcısı (önerilen)");
        for (ProviderOption provider : providers) {
            labels.add(provider.label + " — Disfilm tam ekran");
        }

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setTitle("Disfilm hangi TWA tarayıcısında açılsın?")
                .setItems(labels.toArray(new String[0]), (d, which) -> {
                    if (which == 0) {
                        launchAutomaticTwa();
                    } else {
                        launchSelectedTwa(providers.get(which - 1));
                    }
                })
                .setOnCancelListener(d -> finish())
                .create();
        dialog.setCanceledOnTouchOutside(false);
        dialog.show();
    }

    private List<ProviderOption> findTwaProviders() {
        PackageManager pm = getPackageManager();
        Intent serviceIntent = new Intent("android.support.customtabs.action.CustomTabsService");
        List<ResolveInfo> services = pm.queryIntentServices(
                serviceIntent, PackageManager.GET_RESOLVED_FILTER);
        Map<String, ProviderOption> found = new LinkedHashMap<>();

        for (ResolveInfo resolveInfo : services) {
            ServiceInfo service = resolveInfo.serviceInfo;
            if (service == null || service.packageName == null) continue;
            String alias = PROVIDER_ALIASES.get(service.packageName);
            if (alias == null || found.containsKey(service.packageName)) continue;

            IntentFilter filter = resolveInfo.filter;
            if (filter == null || !filter.hasCategory(TWA_CATEGORY)) continue;

            try {
                ApplicationInfo appInfo = pm.getApplicationInfo(service.packageName, 0);
                CharSequence appLabel = pm.getApplicationLabel(appInfo);
                String label = appLabel == null ? service.packageName : appLabel.toString();
                found.put(service.packageName,
                        new ProviderOption(service.packageName, label, alias));
            } catch (PackageManager.NameNotFoundException ignored) {
                // The provider disappeared between service discovery and label lookup.
            }
        }

        List<ProviderOption> result = new ArrayList<>(found.values());
        Collections.sort(result, (left, right) ->
                left.label.compareToIgnoreCase(right.label));
        return result;
    }

    private void launchAutomaticTwa() {
        launchComponent(new ComponentName(this, DisfilmTwaLauncherActivity.class));
    }

    private void launchSelectedTwa(ProviderOption provider) {
        launchComponent(new ComponentName(getPackageName(),
                getPackageName() + provider.launcherAlias));
    }

    private void launchComponent(ComponentName component) {
        try {
            Intent intent = new Intent();
            intent.setComponent(component);
            // Start the TWA launcher in its own task. Android Browser Helper 2.8.0
            // otherwise restarts LauncherActivity with NEW_TASK from onCreate().
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, "Disfilm tam ekran açılamadı. TWA sağlayıcısını kontrol edin.",
                    Toast.LENGTH_LONG).show();
        }
        finish();
    }
}
