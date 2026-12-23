let temp: number;
let interval: number;
let monitoring = true
let sound_on = true
let last_beep = input.runningTime()
let last_number_time = 0
input.onButtonPressed(Button.A, function on_button_pressed_a() {
    
    monitoring = !monitoring
    last_number_time = 0
    if (!monitoring) {
        music.stopAllSounds()
        basic.showIcon(IconNames.No)
    } else {
        basic.showIcon(IconNames.Yes)
    }
    
})
input.onButtonPressed(Button.B, function on_button_pressed_b() {
    
    sound_on = !sound_on
    if (!sound_on) {
        music.stopAllSounds()
        last_number_time = 0
    } else {
        basic.clearScreen()
    }
    
})
while (true) {
    if (monitoring) {
        temp = input.temperature()
        if (!sound_on && input.runningTime() - last_number_time >= 800) {
            basic.showNumber(temp, 100)
            last_number_time = input.runningTime()
        }
        
        interval = Math.max(120, 1800 - temp * 45)
        if (sound_on && input.runningTime() - last_beep >= interval) {
            music.playTone(880, 45)
            last_beep = input.runningTime()
        }
        
    }
    
    basic.pause(20)
}
