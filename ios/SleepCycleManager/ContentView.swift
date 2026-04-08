import SwiftUI

struct ContentView: View {
    @StateObject private var viewModel = SleepViewModel()
    
    var body: some View {
        VStack(spacing: 32) {
            Text("Sleep Cycle Manager")
                .font(.system(size: 24, weight: .bold))
                .foregroundColor(.purple)
            
            // Wake up display
            VStack(spacing: 8) {
                Text("You should wake up at")
                    .font(.subheadline)
                    .foregroundColor(.gray)
                
                Text(viewModel.wakeUpTime)
                    .font(.system(size: 80, weight: .black, design: .rounded))
                
                if viewModel.isAlarmSet {
                    HStack {
                        Image(systemName: "bell.fill")
                        Text("Alarm set for \(viewModel.wakeUpTime)")
                    }
                    .font(.caption)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(Color.purple.opacity(0.2))
                    .foregroundColor(.purple)
                    .cornerRadius(20)
                }
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 40)
            .background(Color(white: 0.1))
            .cornerRadius(30)
            
            // Cycle Selector
            VStack(alignment: .leading, spacing: 12) {
                Text("Select Sleep Cycles")
                    .font(.headline)
                
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        ForEach(1...8, id: \.self) { count in
                            Button(action: {
                                viewModel.cycles = count
                                viewModel.updateWakeUpTime()
                            }) {
                                Text("\(count)")
                                    .font(.system(size: 18, weight: .bold))
                                    .frame(width: 50, height: 50)
                                    .background(viewModel.cycles == count ? Color.purple : Color(white: 0.15))
                                    .foregroundColor(.white)
                                    .cornerRadius(12)
                            }
                        }
                    }
                }
            }
            
            // Sound Picker
            VStack(alignment: .leading, spacing: 12) {
                Text("Alarm Sound")
                    .font(.headline)
                
                HStack {
                    Picker("Sound", selection: $viewModel.selectedSound) {
                        ForEach(viewModel.sounds, id: \.self) { sound in
                            Text(sound).tag(sound)
                        }
                    }
                    .pickerStyle(.menu)
                    .padding(.horizontal)
                    .background(Color(white: 0.15))
                    .cornerRadius(12)
                    
                    Button(action: {
                        if viewModel.isPreviewing {
                            viewModel.stopPreview()
                        } else {
                            viewModel.previewSound()
                        }
                    }) {
                        Image(systemName: viewModel.isPreviewing ? "stop.fill" : "play.fill")
                            .foregroundColor(.white)
                            .padding()
                            .background(Color.purple.opacity(0.3))
                            .cornerRadius(12)
                    }
                }
            }
            
            Spacer()
            
            // Actions
            VStack(spacing: 16) {
                Button(action: {
                    viewModel.updateWakeUpTime()
                }) {
                    Label("Start Sleep Now", systemImage: "sun.max.fill")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(Color(white: 0.2))
                        .foregroundColor(.white)
                        .cornerRadius(16)
                }
                
                Button(action: {
                    viewModel.toggleAlarm()
                }) {
                    Label(viewModel.isAlarmSet ? "Cancel Alarm" : "Set Alarm", 
                          systemImage: viewModel.isAlarmSet ? "bell.slash.fill" : "bell.fill")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(viewModel.isAlarmSet ? Color.red.opacity(0.2) : Color.purple)
                        .foregroundColor(viewModel.isAlarmSet ? .red : .white)
                        .cornerRadius(16)
                }
            }
        }
        .padding(24)
        .background(Color.black.ignoresSafeArea())
    }
}
