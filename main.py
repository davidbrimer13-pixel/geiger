
mode = 0
monitoring = True
sound_on = True
last_beep = input.running_time()
last_number_time = 0

def mode_name():
    if mode == 0:
        return "HEAT"
    if mode == 1:
        return "LIGHT"
    return "ACCEL"

def show_status():
    if monitoring:
        state = "ON"
    else:
        state = "OFF"
    if sound_on:
        output = "SOUND"
    else:
        output = "NUMBERS"
    basic.show_string(mode_name() + " " + state + " " + output)

def read_sensor():
    if mode == 0:
        return input.temperature()
    if mode == 1:
        return input.light_level()
    return input.acceleration(Dimension.STRENGTH)

def beep_interval(value):
    if mode == 0:
        if value <= 15:
            return 1000
        if value <= 20:
            return 1000 - (value - 15) * 100
        if value <= 25:
            return 500 - (value - 20) * 60
        return 200
    if mode == 1:
        return 1000 - value * 800 // 255

    movement = abs(value - 1023)  # Acceleration strength includes 1 g at rest.
    if movement > 1000:
        movement = 1000
    return 1000 - movement * 800 // 1000

def on_button_pressed_ab():
    global mode, monitoring, last_beep, last_number_time
    mode = (mode + 1) % 3
    monitoring = True
    last_beep = input.running_time()
    last_number_time = 0
    music.stop_all_sounds()
    show_status()

input.on_button_pressed(Button.AB, on_button_pressed_ab)

def on_button_pressed_a():
    global monitoring, last_beep, last_number_time
    monitoring = not monitoring
    last_beep = input.running_time()
    last_number_time = 0
    if not monitoring:
        music.stop_all_sounds()
    show_status()

input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global sound_on, last_beep, last_number_time
    sound_on = not sound_on
    last_beep = input.running_time()
    last_number_time = 0
    if not sound_on:
        music.stop_all_sounds()
    show_status()

input.on_button_pressed(Button.B, on_button_pressed_b)

while True:
    if monitoring:
        value = read_sensor()

        if not sound_on and input.running_time() - last_number_time >= 800:
            basic.show_number(value, 100)
            last_number_time = input.running_time()

        interval = beep_interval(value)
        if sound_on and input.running_time() - last_beep >= interval:
            music.play_tone(880, 45)
            last_beep = input.running_time()

    basic.pause(20)
