package com.example.sleepcycle

import java.util.Calendar

object TimeCalculator {
    private const val CYCLE_DURATION_MINUTES = 90

    fun calculateWakeUpTime(startTime: Long, cycles: Int): Long {
        val calendar = Calendar.getInstance()
        calendar.timeInMillis = startTime
        calendar.add(Calendar.MINUTE, cycles * CYCLE_DURATION_MINUTES)
        return calendar.timeInMillis
    }

    fun formatTime(timeInMillis: Long): String {
        val calendar = Calendar.getInstance()
        calendar.timeInMillis = timeInMillis
        val hour = calendar.get(Calendar.HOUR_OF_DAY)
        val minute = calendar.get(Calendar.MINUTE)
        return String.format("%02d:%02d", hour, minute)
    }
}
