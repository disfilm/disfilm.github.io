package com.disfilm.app;

import androidx.browser.customtabs.CustomTabsCallback;

import com.google.androidbrowserhelper.trusted.LauncherActivity;

/**
 * Disfilm's TWA launcher.
 *
 * Android Browser Helper 2.8.0's default QualityEnforcer deliberately crashes
 * the host app when a provider sends quality_enforcement.crash. Use a plain
 * callback so that provider quality notifications do not terminate Disfilm.
 */
public class DisfilmTwaLauncherActivity extends LauncherActivity {
    @Override
    protected CustomTabsCallback getCustomTabsCallback() {
        return new CustomTabsCallback();
    }
}
