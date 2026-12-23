
monitoring = True
sound_on = True
last_beep = input.running_time()
last_number_time = 0

def on_button_pressed_a():
    global monitoring, last_number_time
    monitoring = not monitoring
    last_number_time = 0
    if not monitoring:
        music.stop_all_sounds()
        basic.show_icon(IconNames.NO)
    else:
        basic.show_icon(IconNames.YES)

input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global sound_on, last_number_time
    sound_on = not sound_on
    if not sound_on:
        music.stop_all_sounds()
        last_number_time = 0
    else:
        basic.clear_screen()

input.on_button_pressed(Button.B, on_button_pressed_b)

while True:
    if monitoring:
        temp = input.temperature()

        if not sound_on and input.running_time() - last_number_time >= 800:
            basic.show_number(temp, 100)
            last_number_time = input.running_time()

        if temp <= 15:
            interval = 1000
        elif temp <= 20:
            interval = 1000 - (temp - 15) * 100
        elif temp <= 25:
            interval = 500 - (temp - 20) * 60
        else:
            interval = 200

        if sound_on and input.running_time() - last_beep >= interval:
            music.play_tone(880, 45)
            last_beep = input.running_time()

    basic.pause(20)
