let value: number;
let interval: number;
let mode = 0
let monitoring = true
let sound_on = true
let last_beep = input.runningTime()
let last_number_time = 0
function mode_name(): string {
    if (mode == 0) {
        return "HEAT"
    }
    
    if (mode == 1) {
        return "LIGHT"
    }
    
    return "ACCEL"
}

function show_status() {
    let state: string;
    let output: string;
    if (monitoring) {
        state = "ON"
    } else {
        state = "OFF"
    }
    
    if (sound_on) {
        output = "SOUND"
    } else {
        output = "NUMBERS"
    }
    
    basic.showString(mode_name() + " " + state + " " + output)
}

function read_sensor(): number {
    if (mode == 0) {
        return input.temperature()
    }
    
    if (mode == 1) {
        return input.lightLevel()
    }
    
    return input.acceleration(Dimension.Strength)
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
    
    let movement = Math.abs(value - 1023)
    //  Acceleration strength includes 1 g at rest.
    if (movement > 1000) {
        movement = 1000
    }
    
    return 1000 - Math.idiv(movement * 800, 1000)
}

input.onButtonPressed(Button.AB, function on_button_pressed_ab() {
    
    mode = (mode + 1) % 3
    monitoring = true
    last_beep = input.runningTime()
    last_number_time = 0
    music.stopAllSounds()
    show_status()
})
input.onButtonPressed(Button.A, function on_button_pressed_a() {
    
    monitoring = !monitoring
    last_beep = input.runningTime()
    last_number_time = 0
    if (!monitoring) {
        music.stopAllSounds()
    }
    
    show_status()
})
input.onButtonPressed(Button.B, function on_button_pressed_b() {
    
    sound_on = !sound_on
    last_beep = input.runningTime()
    last_number_time = 0
    if (!sound_on) {
        music.stopAllSounds()
    }
    
    show_status()
})
while (true) {
    if (monitoring) {
        value = read_sensor()
        if (!sound_on && input.runningTime() - last_number_time >= 800) {
            basic.showNumber(value, 100)
            last_number_time = input.runningTime()
        }
        
        interval = beep_interval(value)
        if (sound_on && input.runningTime() - last_beep >= interval) {
            music.playTone(880, 45)
            last_beep = input.runningTime()
        }
        
    }
    
    basic.pause(20)
}
