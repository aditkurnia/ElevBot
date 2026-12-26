package com.fastsend.app.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED || intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            val prefs = context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
            if (prefs.getBoolean("service_enabled", true)) {
                FastSendService.start(context)
            }
        }
    }
}
