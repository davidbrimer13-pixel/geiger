let value: number;
let display_interval: number;
let display_value: number;
let interval: number;
let mode = 0
let monitoring = true
let sound_on = true
let last_beep = input.runningTime()
let last_number_time = 0
let last_accel_x = 0
let last_accel_y = 0
let last_accel_z = 0
let motion_level = 0
let motion_range = 200
let sensitivity = 3
let alarm_active = false

function reset_motion_tracker() {
    
    last_accel_x = input.acceleration(Dimension.X)
    last_accel_y = input.acceleration(Dimension.Y)
    last_accel_z = input.acceleration(Dimension.Z)
    motion_level = 0
}

function read_sensor(): number {
    
    if (mode == 0) {
        return input.temperature()
    }
    
    if (mode == 1) {
        return input.lightLevel()
    }
    
    let x = input.acceleration(Dimension.X)
    let y = input.acceleration(Dimension.Y)
    let z = input.acceleration(Dimension.Z)
    //  Axis changes catch movement even when total strength stays near 1 g.
    let movement = Math.abs(x - last_accel_x) + Math.abs(y - last_accel_y) + Math.abs(z - last_accel_z)
    last_accel_x = x
    last_accel_y = y
    last_accel_z = z
    if (movement > motion_range) {
        movement = motion_range
    }
    
    if (movement > motion_level) {
        motion_level = movement
    } else if (motion_level > 2) {
        motion_level = motion_level - 2
    } else {
        motion_level = 0
    }
    
    return motion_level
}

function beep_interval(value: number): number {
    if (mode == 0) {
        if (value <= 15) {
            return 1000
        }
        
        if (value <= 20) {
            return 1000 - (value - 15) * 100
        }
        
        if (value <= 25) {
            return 500 - (value - 20) * 60
        }
        
        return 200
    }
    
    if (mode == 1) {
        return 1000 - Math.idiv(value * 800, 255)
    }
    
    return 1000
}

function motion_threshold(): number {
    if (sensitivity == 1) {
        return 120
    }
    if (sensitivity == 2) {
        return 90
    }
    if (sensitivity == 3) {
        return 60
    }
    if (sensitivity == 4) {
        return 30
    }
    return 10
}

function run_motion_alarm(value: number) {
    if (value >= motion_threshold()) {
        if (!alarm_active || input.runningTime() - last_beep >= 250) {
            music.playTone(880, 100)
            last_beep = input.runningTime()
        }
        alarm_active = true
    } else if (alarm_active) {
        music.stopAllSounds()
        alarm_active = false
    }
}

input.onButtonPressed(Button.AB, function on_button_pressed_ab() {
    
    mode = (mode + 1) % 3
    monitoring = true
    last_beep = input.runningTime()
    last_number_time = 0
    alarm_active = false
    music.stopAllSounds()
    basic.clearScreen()
    if (mode == 2) {
        reset_motion_tracker()
    }
    
})
input.onButtonPressed(Button.A, function on_button_pressed_a() {
    
    monitoring = !monitoring
    last_beep = input.runningTime()
    last_number_time = 0
    if (!monitoring) {
        music.stopAllSounds()
        alarm_active = false
    } else if (mode == 2) {
        reset_motion_tracker()
    }
    
    if (monitoring) {
        basic.showString("ON")
    } else {
        basic.showString("OFF")
    }
    
})
input.onButtonPressed(Button.B, function on_button_pressed_b() {
    if (mode == 2) {
        sensitivity = sensitivity % 5 + 1
        last_beep = input.runningTime()
        alarm_active = false
        music.stopAllSounds()
        basic.showNumber(sensitivity)
        return
    }

    sound_on = !sound_on
    last_beep = input.runningTime()
    last_number_time = 0
    if (!sound_on) {
        music.stopAllSounds()
    }

    if (sound_on) {
        basic.showString("SOUND")
    } else {
        basic.showString("NUMBER")
    }
})
while (true) {
    if (monitoring) {
        value = read_sensor()

        if (mode == 2) {
            run_motion_alarm(value)
        } else {
            if (mode == 1) {
                display_interval = 1600
                display_value = Math.idiv(value * 9, 255)
            } else {
                display_interval = 800
                display_value = value
            }

            if (!sound_on && input.runningTime() - last_number_time >= display_interval) {
                basic.showNumber(display_value, 100)
                last_number_time = input.runningTime()
            }
        
            interval = beep_interval(value)
            if (sound_on && input.runningTime() - last_beep >= interval) {
                music.playTone(880, 45)
                last_beep = input.runningTime()
            }
        }
        
    }
    
    basic.pause(20)
}
