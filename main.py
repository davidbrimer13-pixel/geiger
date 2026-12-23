
monitoring = True
sound_on = True
warning = False
last_beep = input.running_time()
last_displayed_temp = None

def on_button_pressed_a():
    global monitoring, warning, last_displayed_temp
    monitoring = not monitoring
    warning = False
    last_displayed_temp = None
    if not monitoring:
        music.stop_all_sounds()
        basic.show_icon(IconNames.NO)
    else:
        basic.show_icon(IconNames.YES)

input.on_button_pressed(Button.A, on_button_pressed_a)

def on_button_pressed_b():
    global sound_on
    sound_on = not sound_on
    if not sound_on:
        music.stop_all_sounds()

input.on_button_pressed(Button.B, on_button_pressed_b)

while True:
    if monitoring:
        temp = input.temperature()

        if temp > 30:
            if not warning:
                basic.show_string("EVACUATE")
                warning = True
                basic.show_icon(IconNames.NO)
            last_displayed_temp = None
        else:
            warning = False
            if temp != last_displayed_temp:
                basic.show_number(temp)
                last_displayed_temp = temp

        interval = max(120, 1800 - temp * 45)
        if sound_on and input.running_time() - last_beep >= interval:
            music.play_tone(880, 45)
            last_beep = input.running_time()

    basic.pause(20)
