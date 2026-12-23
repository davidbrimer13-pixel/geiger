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
        
        if (temp <= 15) {
            interval = 1000
        } else if (temp <= 20) {
            interval = 1000 - (temp - 15) * 100
        } else if (temp <= 25) {
            interval = 500 - (temp - 20) * 60
        } else {
            interval = 200
        }
        
        if (sound_on && input.runningTime() - last_beep >= interval) {
            music.playTone(880, 45)
            last_beep = input.runningTime()
        }
        
    }
    
    basic.pause(20)
}
