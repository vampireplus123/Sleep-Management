package com.example.sleepcycle

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class MainActivity : ComponentActivity() {
    private val viewModel: SleepViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Color(0xFFBB86FC),
                    background = Color(0xFF121212),
                    surface = Color(0xFF1E1E1E)
                )
            ) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    SleepCycleScreen(viewModel)
                }
            }
        }
    }
}

@Composable
fun SleepCycleScreen(viewModel: SleepViewModel) {
    val cycles by viewModel.selectedCycles
    val wakeUpTime by viewModel.wakeUpTime
    val isAlarmSet by viewModel.isAlarmSet
    val selectedSound by viewModel.selectedSound
    val alarmTimeMillis by viewModel.alarmTimeMillis

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(32.dp)
    ) {
        Text(
            text = "Sleep Cycle Manager",
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary
        )

        // Wake up time display
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(text = "You should wake up at", fontSize = 16.sp, color = Color.Gray)
                Text(
                    text = wakeUpTime,
                    fontSize = 64.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White
                )
                if (isAlarmSet) {
                    Text(
                        text = "Alarm set for $wakeUpTime",
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }

        // Cycle Selector
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(text = "Select Sleep Cycles (90 min each)", fontSize = 16.sp)
            Spacer(modifier = Modifier.height(12.dp))
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                contentPadding = PaddingValues(horizontal = 4.dp)
            ) {
                items((1..8).toList()) { cycleCount ->
                    FilterChip(
                        selected = cycles == cycleCount,
                        onClick = { viewModel.setCycles(cycleCount) },
                        label = { Text("$cycleCount") }
                    )
                }
            }
            Text(
                text = "${cycles * 90} minutes of sleep",
                fontSize = 14.sp,
                color = Color.Gray,
                modifier = Modifier.padding(top = 8.dp)
            )
        }

        // Sound Picker
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(text = "Alarm Sound", fontSize = 16.sp)
            Spacer(modifier = Modifier.height(12.dp))
            
            var expanded by remember { mutableStateOf(false) }
            
            Box {
                OutlinedButton(onClick = { expanded = true }) {
                    Text(selectedSound)
                }
                DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                    viewModel.availableSounds.forEach { sound ->
                        DropdownMenuItem(
                            text = { Text(sound) },
                            onClick = {
                                viewModel.setSound(sound)
                                expanded = false
                            }
                        )
                    }
                }
            }
            
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TextButton(onClick = { viewModel.previewSound() }) {
                    Text("Preview")
                }
                TextButton(onClick = { viewModel.stopPreview() }) {
                    Text("Stop")
                }
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        // Action Buttons
        Button(
            onClick = { viewModel.updateWakeUpTime() },
            modifier = Modifier.fillMaxWidth(),
            colors = ButtonDefaults.buttonColors(containerColor = Color.DarkGray)
        ) {
            Text("Start Sleep Now")
        }

        Button(
            onClick = { viewModel.toggleAlarm() },
            modifier = Modifier.fillMaxWidth(),
            colors = ButtonDefaults.buttonColors(
                containerColor = if (isAlarmSet) Color(0xFFCF6679) else MaterialTheme.colorScheme.primary
            )
        ) {
            Text(if (isAlarmSet) "Cancel Alarm" else "Set Alarm")
        }
    }
}
