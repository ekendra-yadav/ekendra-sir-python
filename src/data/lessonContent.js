const pythonExamples = {
  'What is programming?': ['steps = ["Wake up", "Get ready", "Go to class"]\nfor step in steps:\n    print(step)', 'Wake up\nGet ready\nGo to class', 'A program is a list of instructions. Python follows them in order.'],
  'What is Python and where is it used?': ['projects = {"games": "Pygame", "websites": "Django", "AI": "machine learning"}\nfor field, tool in projects.items():\n    print(field, "can use", tool)', 'games can use Pygame\nwebsites can use Django\nAI can use machine learning', 'Python is used in many fields. A dictionary connects each field with an example tool.'],
  'Writing and running the first Python program': ['print("Hello, Young Coders!")\nprint("My first Python program is running.")', 'Hello, Young Coders!\nMy first Python program is running.', 'Each print() line displays one message. Save the file with a .py ending and run it with Python.'],
  'Creating and naming variables': ['student_name = "Aarav"\nclass_level = 6\nprint(student_name, "is in class", class_level)', 'Aarav is in class 6', 'The variable names describe the information they store.'],
  'Introduction to IDE / Vs code': ['student_name = "Aarav"\nclub = "Young Crafts Academy"\nprint(f"{student_name} is learning Python at {club}.")', 'Aarav is learning Python at Young Crafts Academy.', 'An IDE such as Visual Studio Code gives you a place to write, save, organise, and run code. This small program is the kind of file you can create in the editor.'],
  'Creating, saving, and running a Python file': ['# Save this program as greeting.py\nstudent_name = "Maya"\nprint(f"Hello, {student_name}!")\nprint("Welcome to your first Python file.")', 'Hello, Maya!\nWelcome to your first Python file.', 'Save the code in a file named greeting.py. Open the terminal in that folder and run it with: python greeting.py. The .py ending identifies a Python source file.'],
  'Assigning and updating values': ['star_points = 12\nstar_points += 8\nprint("Total stars:", star_points)', 'Total stars: 20', 'The += operator adds to the current value and stores the updated result.'],
  'Single-line and multi-line comments': ['# Keep the player score here\nscore = 25\n\n# Give the player a bonus\nscore += 5\nprint(score)', '30', 'A hash symbol starts a comment. Python skips comment text and runs the instructions.'],
  'int, float, str, complex and bool': ['age = 11\nheight = 1.42\nteam = "Falcons"\nis_ready = True\ncomplex_number = 2 + 3j\nprint(type(age), type(height))\nprint(type(team), type(is_ready), type(complex_number))', "<class 'int'> <class 'float'>\n<class 'str'> <class 'bool'> <class 'complex'>", 'Each value belongs to a different data type: whole number, decimal, text, true/false, or complex number.'],
  'Checking data types using type()': ['pet_name = "Milo"\npet_age = 4\nweight = 6.5\nprint(type(pet_name).__name__)\nprint(type(pet_age).__name__)\nprint(type(weight).__name__)', 'str\nint\nfloat', 'type() checks what kind of value is stored. __name__ displays the short type name.'],
  'Examples of different data types': ['temperature = 24.5\ncity = "Pokhara"\nis_sunny = False\ncolours = ["red", "blue"]\nprint(temperature, city, is_sunny, colours)', '24.5 Pokhara False [\'red\', \'blue\']', 'The example stores a decimal, text, a Boolean value, and a list.'],
  'Implicit type conversion': ['whole_number = 7\ndecimal_number = 2.5\nanswer = whole_number + decimal_number\nprint(answer)\nprint(type(answer).__name__)', '9.5\nfloat', 'Python automatically converts the integer to a float before adding the values.'],
  'Explicit conversion using int(), float(), bool() and str()': ['price_text = "45"\nprice = int(price_text)\nprint(price + 5)\nprint(str(price) + " rupees")', '50\n45 rupees', 'int() changes suitable text to a whole number. str() changes a value to text.'],
  'Converting input values for calculations': ['# Example answer typed by a learner\nfirst_number = "12"\nsecond_number = "8"\ntotal = int(first_number) + int(second_number)\nprint("Total:", total)', 'Total: 20', 'input() gives text, so convert number text with int() before adding.'],
  'Positive and negative indexing': ['fruit = "MANGO"\nprint(fruit[0])\nprint(fruit[2])\nprint(fruit[-1])', 'M\nN\nO', 'Index 0 is the first character. Index -1 is the last character.'],
  'String slicing using start, stop, and step': ['word = "NOTEBOOK"\nprint(word[0:4])\nprint(word[4:])\nprint(word[::2])', 'NOTE\nBOOK\nNTOO', 'A slice selects a part of a string. The stop position is not included.'],
  'Finding string length using len()': ['class_name = "Python Club"\nprint(len(class_name))\nprint("Characters including space:", len(class_name))', '11\nCharacters including space: 11', 'len() counts every character, including spaces.'],
  'Displaying output using print()': ['print("YCA Coding Class")\nprint("Today we will learn:")\nprint("Python variables")', 'YCA Coding Class\nToday we will learn:\nPython variables', 'print() displays each message in the output area.'],
  'Taking user input using input()': ['# Sample run with the answer Maya\nname = "Maya"\nprint("Welcome to class,", name)', 'Welcome to class, Maya', 'In a real program, input("Your name? ") waits for the learner to type a name.'],
  'Formatting output': ['name = "Riya"\npoints = 18\nprint(f"{name} earned {points} points!")', 'Riya earned 18 points!', 'An f-string places variable values inside curly braces in a sentence.'],
  'Arithmetic and assignment operators': ['coins = 10\ncoins += 4\ncoins *= 2\nprint("Coins:", coins)\nprint("Left over:", coins % 3)', 'Coins: 28\nLeft over: 1', 'The program adds, multiplies, and finds a remainder using operators.'],
  'Comparison operators': ['level = 7\nprint(level > 5)\nprint(level == 7)\nprint(level != 3)', 'True\nTrue\nTrue', 'Comparison operators check values and return True or False.'],
  'Logical operators': ['has_ticket = True\nis_with_parent = False\nprint(has_ticket and is_with_parent)\nprint(has_ticket or is_with_parent)\nprint(not has_ticket)', 'False\nTrue\nFalse', 'and needs both conditions, or needs at least one, and not reverses a Boolean value.'],
  'if, elif, and else': ['score = 76\nif score >= 90:\n    print("Gold badge")\nelif score >= 60:\n    print("Silver badge")\nelse:\n    print("Keep practising")', 'Silver badge', 'Python checks conditions from top to bottom and runs the first matching block.'],
  'Nested if statements': ['age = 12\nhas_permission = True\nif age >= 10:\n    if has_permission:\n        print("You can join the coding club.")', 'You can join the coding club.', 'The second if is inside the first. Both conditions must be true to show the message.'],
  'Combining conditions using logical operators': ['age = 11\ncompleted_task = True\nif age >= 9 and completed_task:\n    print("Challenge unlocked!")\nelse:\n    print("Finish the task first.")', 'Challenge unlocked!', 'and combines two checks. Both must be true to unlock the challenge.'],
  'for loops and range()': ['for day in range(1, 4):\n    print("Practice day", day)', 'Practice day 1\nPractice day 2\nPractice day 3', 'range(1, 4) produces 1, 2, and 3. The stop number 4 is not included.'],
  'while loops': ['energy = 3\nwhile energy > 0:\n    print("Energy:", energy)\n    energy -= 1\nprint("Recharge time!")', 'Energy: 3\nEnergy: 2\nEnergy: 1\nRecharge time!', 'A while loop repeats while its condition is true. Updating energy makes the loop stop.'],
  'Nested loops': ['for row in range(1, 3):\n    for seat in range(1, 4):\n        print("Row", row, "Seat", seat)', 'Row 1 Seat 1\nRow 1 Seat 2\nRow 1 Seat 3\nRow 2 Seat 1\nRow 2 Seat 2\nRow 2 Seat 3', 'The inner loop completes all three seats for each row.'],
  'Using break to stop a loop': ['for number in range(1, 8):\n    if number == 5:\n        break\n    print(number)', '1\n2\n3\n4', 'break exits the loop immediately when number reaches 5.'],
  'Using continue to skip an iteration': ['for number in range(1, 6):\n    if number == 3:\n        continue\n    print(number)', '1\n2\n4\n5', 'continue skips the current turn and moves to the next loop turn.'],
  'Loop control in simple programs': ['for attempt in range(1, 6):\n    print("Attempt", attempt)\n    if attempt == 3:\n        print("Three tries completed")\n        break', 'Attempt 1\nAttempt 2\nAttempt 3\nThree tries completed', 'The loop counts attempts and break stops it after the third attempt.'],
  'Defining and calling functions': ['def welcome_student():\n    print("Welcome to Young Crafts Academy!")\n\nwelcome_student()', 'Welcome to Young Crafts Academy!', 'def creates the function. Calling welcome_student() runs its indented instructions.'],
  'Parameters and arguments': ['def make_badge(student, colour):\n    print(student, "earned the", colour, "badge")\n\nmake_badge("Aarav", "blue")', 'Aarav earned the blue badge', 'student and colour are parameters. The values Aarav and blue are arguments.'],
  'Return values': ['def calculate_stars(tasks_done):\n    return tasks_done * 10\n\nstars = calculate_stars(4)\nprint(stars)', '40', 'return sends a result back to the place where the function was called.'],
  'Lists and list operations': ['snacks = ["apple", "banana"]\nsnacks.append("orange")\nsnacks.remove("banana")\nprint(snacks)', "['apple', 'orange']", 'append() adds an item and remove() removes a matching item.'],
  'Tuples and sets': ['weekdays = ("Mon", "Tue", "Wed")\nunique_scores = {5, 8, 5, 9}\nprint(weekdays[0])\nprint(sorted(unique_scores))', 'Mon\n[5, 8, 9]', 'A tuple keeps an ordered group of values. A set stores unique values only.'],
  'Dictionaries and key-value pairs': ['player = {"name": "Sam", "score": 42}\nprint(player["name"])\nplayer["score"] = 50\nprint(player["score"])', 'Sam\n50', 'A dictionary stores values under keys. You can look up or update a value by its key.'],
  'Common syntax and runtime errors': ['# A syntax error example is missing a closing bracket:\n# print("Hello"\n\n# This corrected line runs:\nprint("Hello")\nprint(10 / 2)', 'Hello\n5.0', 'A syntax error breaks Python grammar. A runtime error happens while a program is running.'],
  'try and except blocks': ['try:\n    result = 12 / 0\nexcept ZeroDivisionError:\n    print("You cannot divide by zero.")', 'You cannot divide by zero.', 'try contains code that may fail. except handles the specific error safely.'],
  'Handling invalid user input': ['typed_age = "eleven"\ntry:\n    age = int(typed_age)\n    print("Next year:", age + 1)\nexcept ValueError:\n    print("Please enter your age using digits.")', 'Please enter your age using digits.', 'int() cannot convert the word eleven to a number, so ValueError is handled.'],
  'Opening and closing files': ['file = open("notes.txt", "w")\nfile.write("My first file note")\nfile.close()\nprint("The file is saved.")', 'The file is saved.', 'open() opens a file. close() releases it after the writing is finished.'],
  'Reading and writing text files': ['with open("story.txt", "w") as file:\n    file.write("A robot learned to draw.")\n\nwith open("story.txt", "r") as file:\n    story = file.read()\nprint(story)', 'A robot learned to draw.', 'The first block writes text. The second block reads it back.'],
  'File modes and with open()': ['with open("scores.txt", "w") as file:\n    file.write("Asha: 20\\n")\nwith open("scores.txt", "a") as file:\n    file.write("Rohan: 25\\n")\nprint("Saved two scores.")', 'Saved two scores.', 'w writes a new file, a adds to the end, and with closes the file automatically.']
};

const turtleCode = {
  'What Turtle Graphics is': 'import turtle\npen = turtle.Turtle()\npen.shape("turtle")\npen.color("seagreen")\npen.forward(100)\nturtle.done()',
  'Creating drawings using Python commands': 'import turtle\nartist = turtle.Turtle()\nartist.forward(90)\nartist.left(120)\nartist.forward(90)\nartist.left(120)\nartist.forward(90)\nturtle.done()',
  'Importing the turtle module': 'import turtle\nprint("Turtle tools are ready!")\npen = turtle.Turtle()\npen.circle(35)\nturtle.done()',
  'Creating the screen and turtle object': 'import turtle\nscreen = turtle.Screen()\nscreen.title("My Drawing Canvas")\npen = turtle.Turtle()\npen.forward(80)\nturtle.done()',
  'Setting screen title and background': 'import turtle\nscreen = turtle.Screen()\nscreen.title("Ocean Art")\nscreen.bgcolor("lightcyan")\npen = turtle.Turtle()\npen.color("navy")\npen.circle(45)\nturtle.done()',
  'forward() and backward()': 'import turtle\npen = turtle.Turtle()\npen.forward(100)\npen.backward(40)\nturtle.done()',
  'left() and right()': 'import turtle\npen = turtle.Turtle()\npen.left(90)\npen.forward(70)\npen.right(45)\npen.forward(70)\nturtle.done()',
  'penup() and pendown()': 'import turtle\npen = turtle.Turtle()\npen.forward(50)\npen.penup()\npen.goto(100, 60)\npen.pendown()\npen.circle(25)\nturtle.done()',
  'Drawing straight lines': 'import turtle\npen = turtle.Turtle()\npen.pensize(4)\npen.forward(140)\nturtle.done()',
  'Understanding turns and angles': 'import turtle\npen = turtle.Turtle()\nfor turn in range(4):\n    pen.forward(90)\n    pen.left(90)\nturtle.done()',
  'Directions and basic coordinates': 'import turtle\npen = turtle.Turtle()\npen.goto(80, 60)\npen.goto(-80, 60)\npen.goto(0, 0)\nturtle.done()',
  'Drawing squares and rectangles': 'import turtle\npen = turtle.Turtle()\nfor side in [140, 80, 140, 80]:\n    pen.forward(side)\n    pen.right(90)\nturtle.done()',
  'Drawing triangles and polygons': 'import turtle\npen = turtle.Turtle()\nsides = 6\nfor side in range(sides):\n    pen.forward(70)\n    pen.left(360 / sides)\nturtle.done()',
  'Turning angles for different shapes': 'import turtle\npen = turtle.Turtle()\nfor side in range(5):\n    pen.forward(90)\n    pen.right(72)\nturtle.done()',
  'Using for loops with Turtle commands': 'import turtle\npen = turtle.Turtle()\nfor step in range(6):\n    pen.forward(35)\n    pen.left(60)\nturtle.done()',
  'Using range() to repeat movements': 'import turtle\npen = turtle.Turtle()\nfor count in range(8):\n    pen.forward(45)\n    pen.right(45)\nturtle.done()',
  'Drawing shapes with fewer commands': 'import turtle\npen = turtle.Turtle()\nfor side in range(4):\n    pen.forward(100)\n    pen.right(90)\nturtle.done()',
  'Introduction to nested loops': 'import turtle\npen = turtle.Turtle()\nfor shape in range(3):\n    for side in range(4):\n        pen.forward(50)\n        pen.right(90)\n    pen.right(120)\nturtle.done()',
  'Repeating shapes inside another loop': 'import turtle\npen = turtle.Turtle()\nfor flower in range(6):\n    for petal in range(2):\n        pen.circle(35, 60)\n        pen.left(120)\n    pen.left(60)\nturtle.done()',
  'Creating stars and geometric patterns': 'import turtle\npen = turtle.Turtle()\npen.color("purple")\nfor point in range(5):\n    pen.forward(130)\n    pen.right(144)\nturtle.done()',
  'Changing pen colour using pencolor()': 'import turtle\npen = turtle.Turtle()\npen.pencolor("crimson")\npen.circle(55)\nturtle.done()',
  'Changing fill colour using fillcolor()': 'import turtle\npen = turtle.Turtle()\npen.fillcolor("gold")\npen.begin_fill()\npen.circle(45)\npen.end_fill()\nturtle.done()',
  'Filling shapes using begin_fill() and end_fill()': 'import turtle\npen = turtle.Turtle()\npen.color("darkgreen", "lightgreen")\npen.begin_fill()\nfor side in range(3):\n    pen.forward(100)\n    pen.left(120)\npen.end_fill()\nturtle.done()',
  'Changing line thickness using pensize()': 'import turtle\npen = turtle.Turtle()\npen.pensize(8)\npen.forward(120)\nturtle.done()',
  'Controlling drawing speed using speed()': 'import turtle\npen = turtle.Turtle()\npen.speed(2)\nfor side in range(4):\n    pen.forward(100)\n    pen.left(90)\nturtle.done()',
  'Combining different shapes in one drawing': 'import turtle\npen = turtle.Turtle()\npen.circle(35)\npen.penup()\npen.goto(100, 0)\npen.pendown()\nfor side in range(4):\n    pen.forward(55)\n    pen.right(90)\nturtle.done()',
  'Changing position and direction': 'import turtle\npen = turtle.Turtle()\npen.goto(-100, 40)\npen.setheading(0)\npen.forward(80)\npen.setheading(90)\npen.forward(60)\nturtle.done()',
  'Creating simple scenes using shapes': 'import turtle\npen = turtle.Turtle()\npen.penup(); pen.goto(-40, -60); pen.pendown()\npen.color("saddlebrown", "orange")\npen.begin_fill()\nfor side in range(3):\n    pen.forward(80); pen.left(120)\npen.end_fill()\nturtle.done()',
  'Drawing circles using circle()': 'import turtle\npen = turtle.Turtle()\nfor radius in [20, 40, 60]:\n    pen.circle(radius)\nturtle.done()',
  'Changing circle size and direction': 'import turtle\npen = turtle.Turtle()\npen.circle(35, 180)\npen.left(90)\npen.circle(60, 180)\nturtle.done()',
  'Creating spiral patterns': 'import turtle\npen = turtle.Turtle()\nfor distance in range(10, 110, 10):\n    pen.forward(distance)\n    pen.right(45)\nturtle.done()',
  'Planning a drawing using basic shapes': 'import turtle\npen = turtle.Turtle()\n# Plan: roof triangle, then house square\nfor side in range(4):\n    pen.forward(80); pen.right(90)\npen.left(30); pen.forward(80); pen.right(120); pen.forward(80)\nturtle.done()',
  'Combining loops, colours, and movement': 'import turtle\npen = turtle.Turtle()\ncolours = ["red", "orange", "blue", "green"]\nfor colour in colours:\n    pen.color(colour)\n    pen.forward(70)\n    pen.left(90)\nturtle.done()',
  'Creating a final Turtle artwork': 'import turtle\npen = turtle.Turtle()\ncolours = ["magenta", "gold", "turquoise", "purple"]\nfor colour in colours:\n    pen.color(colour)\n    for petal in range(6):\n        pen.circle(35, 60)\n        pen.left(120)\n    pen.left(90)\nturtle.done()'
};

const tkinterCode = {
  'What is a GUI?': 'import tkinter as tk\napp = tk.Tk()\napp.title("My First GUI")\ntk.Label(app, text="Welcome, learner!").pack(padx=20, pady=20)\napp.mainloop()',
  'Examples of GUI applications': 'import tkinter as tk\napp = tk.Tk()\napp.title("Mini App Examples")\nfor name in ["Calculator", "Paint", "Music Player"]:\n    tk.Label(app, text=name).pack(anchor="w")\napp.mainloop()',
  'Command-line input and output': 'name = "Nima"\nprint("Hello", name)\nprint("This is text-based input and output.")',
  'Graphical interaction using windows, buttons, and fields': 'import tkinter as tk\napp = tk.Tk()\nname = tk.Entry(app)\nname.pack()\ntk.Button(app, text="Greet", command=lambda: result.config(text="Hello " + name.get())).pack()\nresult = tk.Label(app, text="Type your name")\nresult.pack()\napp.mainloop()',
  'What Tkinter is used for': 'import tkinter as tk\napp = tk.Tk()\napp.title("YCA Helper")\ntk.Label(app, text="Tkinter builds desktop windows.").pack(padx=18, pady=18)\napp.mainloop()',
  'Importing the tkinter module': 'import tkinter as tk\nwindow = tk.Tk()\nwindow.title("Tkinter is ready")\ntk.Label(window, text="Module imported successfully").pack()\nwindow.mainloop()',
  'Creating the main window using Tk()': 'import tkinter as tk\nmain_window = tk.Tk()\nmain_window.title("Student Dashboard")\nmain_window.geometry("420x260")\nmain_window.mainloop()',
  'Starting the application using mainloop()': 'import tkinter as tk\nwindow = tk.Tk()\ntk.Label(window, text="The event loop keeps this window active.").pack(padx=15, pady=15)\nwindow.mainloop()',
  'Setting the window title': 'import tkinter as tk\nwindow = tk.Tk()\nwindow.title("My Science Quiz")\nwindow.mainloop()',
  'Changing window geometry and background colour': 'import tkinter as tk\nwindow = tk.Tk()\nwindow.geometry("500x300")\nwindow.configure(bg="lightblue")\nwindow.mainloop()',
  'Creating labels using Label()': 'import tkinter as tk\nwindow = tk.Tk()\ntitle = tk.Label(window, text="Space Explorer", font=("Arial", 20))\ntitle.pack(pady=25)\nwindow.mainloop()',
  'Customising text, font, and colour': 'import tkinter as tk\nwindow = tk.Tk()\ntk.Label(window, text="Great work!", font=("Arial", 18, "bold"), fg="purple", bg="lavender").pack(padx=25, pady=25)\nwindow.mainloop()',
  'Creating buttons using Button()': 'import tkinter as tk\nwindow = tk.Tk()\ntk.Button(window, text="Start Game").pack(padx=25, pady=25)\nwindow.mainloop()',
  'Connecting buttons to functions using command': 'import tkinter as tk\nwindow = tk.Tk()\ndef start_game():\n    message.config(text="The game has started!")\nmessage = tk.Label(window, text="Ready?")\nmessage.pack()\ntk.Button(window, text="Start", command=start_game).pack()\nwindow.mainloop()',
  'Responding to button clicks': 'import tkinter as tk\nwindow = tk.Tk()\ncount = 0\ndef add_point():\n    global count\n    count += 1\n    score.config(text=f"Score: {count}")\nscore = tk.Label(window, text="Score: 0")\nscore.pack()\ntk.Button(window, text="Add point", command=add_point).pack()\nwindow.mainloop()',
  'Arranging widgets using pack()': 'import tkinter as tk\nwindow = tk.Tk()\ntk.Label(window, text="Top section").pack(side="top", pady=8)\ntk.Button(window, text="Continue").pack(side="bottom", pady=8)\nwindow.mainloop()',
  'Arranging widgets in rows and columns using grid()': 'import tkinter as tk\nwindow = tk.Tk()\ntk.Label(window, text="Name").grid(row=0, column=0, padx=8, pady=8)\ntk.Entry(window).grid(row=0, column=1, padx=8, pady=8)\ntk.Button(window, text="Save").grid(row=1, column=1)\nwindow.mainloop()',
  'Creating input fields using Entry()': 'import tkinter as tk\nwindow = tk.Tk()\nname_box = tk.Entry(window, width=25)\nname_box.pack(padx=15, pady=15)\nwindow.mainloop()',
  'Getting text using get()': 'import tkinter as tk\nwindow = tk.Tk()\nname_box = tk.Entry(window)\nname_box.pack()\nresult = tk.Label(window, text="Your name will appear here")\nresult.pack()\ndef show_name():\n    result.config(text="Hello " + name_box.get())\ntk.Button(window, text="Show", command=show_name).pack()\nwindow.mainloop()',
  'Clearing input using delete()': 'import tkinter as tk\nwindow = tk.Tk()\nentry = tk.Entry(window)\nentry.pack()\ndef clear_text():\n    entry.delete(0, tk.END)\ntk.Button(window, text="Clear", command=clear_text).pack()\nwindow.mainloop()',
  'Writing functions for button actions': 'import tkinter as tk\nwindow = tk.Tk()\ndef show_tip():\n    tip.config(text="Practise a little every day.")\ntip = tk.Label(window, text="Click for a learning tip")\ntip.pack()\ntk.Button(window, text="Show tip", command=show_tip).pack()\nwindow.mainloop()',
  'Basic event-driven programming': 'import tkinter as tk\nwindow = tk.Tk()\ndef key_pressed(event):\n    status.config(text=f"You pressed: {event.keysym}")\nstatus = tk.Label(window, text="Press any key")\nstatus.pack(padx=20, pady=20)\nwindow.bind("<Key>", key_pressed)\nwindow.mainloop()',
  'Updating labels with new text': 'import tkinter as tk\nwindow = tk.Tk()\nstatus = tk.Label(window, text="Waiting...")\nstatus.pack()\ndef update_status():\n    status.config(text="Task completed!")\ntk.Button(window, text="Finish task", command=update_status).pack()\nwindow.mainloop()',
  'Displaying calculation results and messages': 'import tkinter as tk\nwindow = tk.Tk()\nfirst = tk.Entry(window); first.pack()\nsecond = tk.Entry(window); second.pack()\nresult = tk.Label(window, text="Answer: "); result.pack()\ndef add_numbers():\n    result.config(text="Answer: " + str(float(first.get()) + float(second.get())))\ntk.Button(window, text="Add", command=add_numbers).pack()\nwindow.mainloop()',
  'Taking number inputs': 'import tkinter as tk\nwindow = tk.Tk()\nfirst_number = tk.Entry(window); first_number.pack()\nsecond_number = tk.Entry(window); second_number.pack()\ntk.Label(window, text="Enter two numbers, then choose an operation.").pack()\nwindow.mainloop()',
  'Basic arithmetic operations': 'first = 14\nsecond = 6\nprint("Add:", first + second)\nprint("Subtract:", first - second)\nprint("Multiply:", first * second)\nprint("Divide:", first / second)',
  'Displaying results and handling simple input errors': 'first_text = "14"\nsecond_text = "0"\ntry:\n    answer = float(first_text) / float(second_text)\n    print("Answer:", answer)\nexcept ZeroDivisionError:\n    print("A number cannot be divided by zero.")',
  'Changing messages after button clicks': 'import tkinter as tk\nwindow = tk.Tk()\nmessage = tk.Label(window, text="Welcome!"); message.pack()\ndef change_message():\n    message.config(text="You clicked the button!")\ntk.Button(window, text="Click me", command=change_message).pack()\nwindow.mainloop()',
  'Updating text and background colours': 'import tkinter as tk\nwindow = tk.Tk()\nlabel = tk.Label(window, text="Colourful learning", bg="lightyellow")\nlabel.pack(padx=20, pady=20)\ndef change_colour():\n    label.config(text="Blue theme", bg="lightblue", fg="navy")\ntk.Button(window, text="Change theme", command=change_colour).pack()\nwindow.mainloop()',
  'Using conditions to select responses': 'import tkinter as tk\nwindow = tk.Tk()\nscore = 8\nmessage = "Excellent work!" if score >= 8 else "Keep practising!"\ntk.Label(window, text=message).pack(padx=20, pady=20)\nwindow.mainloop()',
  'Combining common Tkinter widgets': 'import tkinter as tk\nwindow = tk.Tk()\ntk.Label(window, text="Mini Profile").grid(row=0, column=0, columnspan=2)\ntk.Label(window, text="Name").grid(row=1, column=0)\nname = tk.Entry(window); name.grid(row=1, column=1)\ntk.Button(window, text="Save").grid(row=2, column=1)\nwindow.mainloop()',
  'Organising a simple application layout': 'import tkinter as tk\nwindow = tk.Tk()\nheader = tk.Frame(window, bg="navy"); header.pack(fill="x")\ntk.Label(header, text="YCA Study Planner", fg="white", bg="navy").pack(pady=12)\nbody = tk.Frame(window); body.pack(padx=15, pady=15)\ntk.Entry(body).grid(row=0, column=0)\ntk.Button(body, text="Add task").grid(row=0, column=1)\nwindow.mainloop()',
  'Testing and improving the interface': 'import tkinter as tk\nwindow = tk.Tk()\nwindow.title("Accessible Button")\nbutton = tk.Button(window, text="Save your work", width=22, height=2)\nbutton.pack(padx=24, pady=24)\nwindow.mainloop()'
};

const aiExamples = {
  'Meaning of Artificial Intelligence': ['skills = ["recognise pictures", "suggest music", "understand speech"]\nfor skill in skills:\n    print("AI can help computers", skill)', 'AI can help computers recognise pictures\nAI can help computers suggest music\nAI can help computers understand speech', 'AI systems are designed to perform tasks such as recognising patterns in data.'],
  'Examples of AI in everyday life': ['ai_apps = ["map traffic prediction", "voice typing", "video recommendations"]\nfor app in ai_apps:\n    print(app)', 'map traffic prediction\nvoice typing\nvideo recommendations', 'These are examples of AI features people may meet in everyday apps.'],
  'AI in mobile phones and digital assistants': ['spoken_request = "Set an alarm for seven"\nif "alarm" in spoken_request.lower():\n    print("A voice assistant may help set an alarm.")', 'A voice assistant may help set an alarm.', 'A voice assistant can detect words in a spoken request and choose a suitable action.'],
  'AI features in games and common applications': ['player_action = "jump"\nif player_action == "jump":\n    print("The game character jumps.")\nelse:\n    print("The character waits.")', 'The game character jumps.', 'A game can use rules or AI techniques to respond to player actions.'],
  'Rule-based instructions in regular programming': ['temperature = 31\nif temperature > 30:\n    print("Show a hot-day message")\nelse:\n    print("Show a normal-day message")', 'Show a hot-day message', 'A regular rule-based program follows conditions written by the programmer.'],
  'How AI systems use data and patterns': ['study_hours = [1, 2, 3, 4]\npractice_scores = [50, 60, 72, 82]\nfor hours, score in zip(study_hours, practice_scores):\n    print(hours, "hours ->", score, "practice points")', '1 hours -> 50 practice points\n2 hours -> 60 practice points\n3 hours -> 72 practice points\n4 hours -> 82 practice points', 'Data can show patterns. A real AI model needs many examples and careful testing before making predictions.'],
  'Basic differences between traditional programming and AI': ['# Traditional programming: a fixed rule\npoints = 45\nprint("Pass" if points >= 40 else "Try again")\n\n# AI systems learn patterns from example data; this is only a label\nprint("An AI model is trained with examples.")', 'Pass\nAn AI model is trained with examples.', 'Traditional code follows rules we write. Machine-learning systems learn patterns from training data.'],
  'How a simple chatbot works': ['message = "hello"\nif message == "hello":\n    print("Hi! Welcome to the YCA chatbot.")\nelse:\n    print("Tell me what you would like to learn.")', 'Hi! Welcome to the YCA chatbot.', 'The chatbot checks the message and selects a reply using a rule.'],
  'Using if, elif, and else for responses': ['message = "help"\nif message == "hello":\n    reply = "Hi there!"\nelif message == "help":\n    reply = "Try asking about Python."\nelse:\n    reply = "I am still learning."\nprint(reply)', 'Try asking about Python.', 'if and elif test possible messages. else provides a response when no rule matches.'],
  'Checking messages for specific words': ['message = "Can you help me learn Python?"\nif "python" in message.lower():\n    print("Let us explore Python together!")', 'Let us explore Python together!', 'in checks whether a word appears in the message.'],
  'Using lower() and in for keyword detection': ['message = "I LOVE TURTLE ART".lower()\nif "turtle" in message:\n    print("Turtle Graphics is a great place to start!")', 'Turtle Graphics is a great place to start!', 'lower() makes the message lowercase, so matching is not affected by capital letters.'],
  'Providing responses based on detected keywords': ['message = "Tell me a joke".lower()\nif "joke" in message:\n    reply = "Why did the computer get cold? It left its Windows open!"\nelif "python" in message:\n    reply = "Python is ready for your next idea."\nelse:\n    reply = "I do not know that one yet."\nprint(reply)', 'Why did the computer get cold? It left its Windows open!', 'The program chooses a reply depending on which keyword it detects first.'],
  'Storing keywords and responses in lists': ['keywords = ["hello", "python", "turtle"]\nreplies = ["Hi!", "Python is fun!", "Let us draw!"]\nfor word, reply in zip(keywords, replies):\n    print(word, "->", reply)', 'hello -> Hi!\npython -> Python is fun!\nturtle -> Let us draw!', 'Two lists can keep matching keywords and replies in the same order.'],
  'Selecting suitable responses': ['message = "I want to draw a turtle".lower()\nresponses = {"turtle": "Open the Turtle Graphics lesson.", "python": "Open Python Foundations."}\nfor keyword, reply in responses.items():\n    if keyword in message:\n        print(reply)\n        break', 'Open the Turtle Graphics lesson.', 'The chatbot searches for a matching keyword and selects its response.'],
  'Expanding chatbot conversations': ['conversation = {"hello": "Hello!", "name": "I am the YCA learning bot.", "bye": "See you next time!"}\nmessage = "name"\nprint(conversation.get(message, "Please try hello, name, or bye."))', 'I am the YCA learning bot.', 'A dictionary makes it easier to add more message-and-response pairs.'],
  'What computer vision means': ['image_details = {"width": 640, "height": 480, "colour": "RGB"}\nprint("Image size:", image_details["width"], "x", image_details["height"])\nprint("Colour format:", image_details["colour"])', 'Image size: 640 x 480\nColour format: RGB', 'Computer vision is a field of AI that helps computers analyse images and videos.'],
  'How computers process images and camera input': ['# A tiny pretend image represented by pixel brightness values\npixels = [12, 40, 180, 210]\naverage = sum(pixels) / len(pixels)\nprint("Average brightness:", average)', 'Average brightness: 110.5', 'A digital image contains pixels. This small example calculates brightness values; it is not face recognition.'],
  'Examples of image and face recognition': ['image_tasks = ["sort photos by objects", "unlock a device with face recognition", "read text from a picture"]\nfor task in image_tasks:\n    print("Computer vision example:", task)', 'Computer vision example: sort photos by objects\nComputer vision example: unlock a device with face recognition\nComputer vision example: read text from a picture', 'These are different computer-vision tasks. Face recognition and face detection are not the same thing.'],
  'Basic idea of face detection': ['# Demonstration of a detection result, not a real camera detector\ndetections = [{"label": "face", "confidence": 0.96}]\nfor item in detections:\n    print(item["label"], "detected with confidence", item["confidence"])', 'face detected with confidence 0.96', 'A face detector locates possible faces in an image. A confidence score is a model estimate, not a guarantee.'],
  'Teacher-guided AI camera demonstration': ['camera_demo_steps = ["Ask permission", "Use a test image", "Run the classroom demo", "Discuss what the model detected"]\nfor step, instruction in enumerate(camera_demo_steps, start=1):\n    print(step, instruction)', '1 Ask permission\n2 Use a test image\n3 Run the classroom demo\n4 Discuss what the model detected', 'A teacher-guided demonstration should use consent, safe sample images, and explain the model limits.'],
  'How machines identify faces in images': ['# Example of labelled image regions returned by a model\nregions = [(40, 30, 90, 90), (160, 35, 90, 90)]\nfor x, y, width, height in regions:\n    print("Face box:", x, y, width, height)', 'Face box: 40 30 90 90\nFace box: 160 35 90 90', 'A detector may return rectangles around likely faces. These coordinates are an example, not a real detection.'],
  'Using conditions for smart game responses': ['player_score = 8\nif player_score >= 10:\n    print("Level up!")\nelif player_score >= 5:\n    print("Almost there. Collect two more stars!")\nelse:\n    print("Keep exploring!")', 'Almost there. Collect two more stars!', 'The game responds differently depending on the player score.'],
  'Exploring simple AI-style game behaviour': ['secret_number = 4\nguess = 3\nif guess == secret_number:\n    print("Correct guess!")\nelse:\n    print("Try a different number.")', 'Try a different number.', 'This is rule-based game behaviour. A more advanced game could use an AI model for adaptive difficulty.'],
  'Using variables, conditions, loops, and functions': ['def award_stars(tasks):\n    stars = 0\n    for task_done in tasks:\n        if task_done:\n            stars += 1\n    return stars\n\ncompleted = [True, False, True, True]\nprint("Stars:", award_stars(completed))', 'Stars: 3', 'The function uses a list, loop, condition, variable, and return value together.'],
  'Building an interactive mini-project': ['def choose_activity(choice):\n    activities = {"draw": "Open Turtle Art", "quiz": "Start the Python Quiz"}\n    return activities.get(choice, "Choose draw or quiz")\n\nprint(choose_activity("draw"))', 'Open Turtle Art', 'A mini-project combines a function and dictionary to respond to a user choice.'],
  'Identifying everyday problems AI may help solve': ['problems = {"busy roads": "traffic prediction", "language barriers": "translation support", "lost objects": "image search"}\nfor problem, possible_tool in problems.items():\n    print(problem, "->", possible_tool)', 'busy roads -> traffic prediction\nlanguage barriers -> translation support\nlost objects -> image search', 'AI may assist with these problems, but people should check results and consider privacy and fairness.'],
  'Useful and responsible applications of AI': ['responsible_ai_check = ["Ask permission before using personal data", "Check important results", "Keep a human in charge", "Avoid unfair decisions"]\nfor rule in responsible_ai_check:\n    print("✓", rule)', '✓ Ask permission before using personal data\n✓ Check important results\n✓ Keep a human in charge\n✓ Avoid unfair decisions', 'Responsible AI considers privacy, fairness, accuracy, and human oversight.'],
  'Brainstorming future AI tools': ['future_ideas = ["A garden helper that checks soil", "A study planner that suggests breaks", "A recycling sorter"]\nfor idea in future_ideas:\n    print("Idea:", idea)', 'Idea: A garden helper that checks soil\nIdea: A study planner that suggests breaks\nIdea: A recycling sorter', 'A useful invention starts with a real problem and a clear idea of who it helps.'],
  'Sharing and presenting project ideas': ['project = {"name": "Smart Garden Buddy", "problem": "Plants need regular care", "idea": "Use sensor data to suggest watering"}\nfor heading, detail in project.items():\n    print(heading.title() + ":", detail)', 'Name: Smart Garden Buddy\nProblem: Plants need regular care\nIdea: Use sensor data to suggest watering', 'A short project pitch explains the name, the problem, and the proposed solution.']
};

const installationGuide = {
  version: 'Python 3.15.3 (64-bit)',
  manager: 'Standalone Windows installer shown in the supplied screenshots',
  updated: 'Screenshots supplied: 16 December 2026',
  steps: [
    {
      title: 'Find the official Python download page',
      text: 'Open your browser and search for “Python download for Windows”. Choose the result from Python.org. Check the website address before downloading. Do not use third-party download websites.',
      image: '/assets/install-guide/screenshots/01-open-python-org.png',
      alt: 'User-supplied search screenshot with a red box around the official Python.org Download Python result.',
      caption: 'The red box marks the official Python.org search result.'
    },
    {
      title: 'Choose the Windows installer',
      text: 'On the Python downloads page, find the standalone installer link for the Windows release shown in the screenshot: Python 3.15.3. Select that version link to download the 64-bit Windows installer. The page may also show a Python install manager button; these screenshots follow the standalone installer route.',
      image: '/assets/install-guide/screenshots/02-choose-windows-installer.png',
      alt: 'User-supplied Python.org downloads page screenshot with a red box around the Python 3.15.3 standalone installer link.',
      caption: 'The red box marks the standalone Python 3.15.3 link used in these screenshots.'
    },
    {
      title: 'Open the downloaded installer',
      text: 'When the download finishes, open the browser downloads panel and select python-3.15.3-amd64.exe. If the download panel is closed, use your browser’s Downloads option to find the file.',
      image: '/assets/install-guide/screenshots/03-open-downloaded-installer.png',
      alt: 'User-supplied Chrome downloads panel screenshot with a red box around the downloaded python-3.15.3-amd64.exe file.',
      caption: 'The red box marks the downloaded Python installer. The file name may differ for a newer release.'
    },
    {
      title: 'Keep the recommended options and install',
      text: 'In the Python Setup window, select “Use admin privileges when installing py.exe” if available, and make sure “Add python.exe to PATH” is checked. Then select “Install Now”. Adding Python to PATH makes it easier to run Python from Command Prompt.',
      image: '/assets/install-guide/screenshots/04-install-python-and-add-to-path.png',
      alt: 'User-supplied Python Setup screenshot with red boxes around the recommended checkboxes and Install Now area.',
      caption: 'Both red boxes matter: check the options at the bottom, then select Install Now.'
    },
    {
      title: 'Allow the installer to make changes',
      text: 'Windows may show a User Account Control message. Confirm that the app is Python 3.15.3 and the verified publisher is Python Software Foundation. If those details match, select “Yes” to continue.',
      image: '/assets/install-guide/screenshots/05-approve-windows-security-prompt.png',
      alt: 'User-supplied Windows User Account Control screenshot with a red box around the Yes button.',
      caption: 'Select Yes only after checking the app name and verified publisher.'
    },
    {
      title: 'Wait for installation to finish',
      text: 'The setup window will show the installation progress. Keep the window open and wait. Do not turn off your computer while setup is running.',
      image: '/assets/install-guide/screenshots/06-wait-for-setup.png',
      alt: 'User-supplied Python Setup Progress screenshot with a red box around the progress area.',
      caption: 'No click is needed during this step. Wait until setup reports success.'
    },
    {
      title: 'Close the successful setup window',
      text: 'When the message says “Setup was successful”, select “Close”. Python has now been installed on the computer.',
      image: '/assets/install-guide/screenshots/07-close-successful-setup.png',
      alt: 'User-supplied successful Python setup screenshot with a red box around the Close button.',
      caption: 'The red box marks the Close button after the success message appears.'
    },
    {
      title: 'Open Command Prompt',
      text: 'Open the Windows Start menu and type “cmd”. Select “Command Prompt” from the search results. You do not need to run it as administrator for the next checks.',
      image: '/assets/install-guide/screenshots/08-open-command-prompt.png',
      alt: 'User-supplied Windows Start search screenshot with red boxes around the cmd search field and Command Prompt result.',
      caption: 'Search for cmd, then open the Command Prompt result.'
    },
    {
      title: 'Check the installed Python version',
      text: 'In Command Prompt, type the command below and press Enter. The screenshot shows Python 3.15.3. Your version number may be different if you install a newer release.',
      command: 'python --version',
      image: '/assets/install-guide/screenshots/09-check-python-version.png',
      alt: 'User-supplied Command Prompt screenshot with a red box around python --version and its version output.',
      caption: 'The red box marks the command and the version response.'
    },
    {
      title: 'Run your first Python instruction',
      text: 'In Command Prompt, type “python” and press Enter. When the >>> prompt appears, type the print instruction below and press Enter. You should see Hello World. To leave the Python prompt afterwards, type exit() and press Enter.',
      command: 'python',
      extraCommand: 'print("Hello World")',
      image: '/assets/install-guide/screenshots/10-run-first-python-command.png',
      alt: 'User-supplied Command Prompt screenshot with red boxes around the python command and print Hello World instruction.',
      caption: 'First enter Python, then type the print instruction after the >>> prompt.'
    }
  ],
  note: 'These steps and screenshots show the standalone Python 3.15.3 (64-bit) Windows installer. Python.org may offer a newer release or a different download layout later. Always use the official Python.org download page and choose the current stable Windows installer. If the command “python” is not recognised, close and reopen Command Prompt. If it still does not work, restart Windows and check that “Add python.exe to PATH” was selected during installation.'
};

function makeContent(topic, moduleId) {
  if (topic === 'Installing Python') return { type: 'installation', definition: 'Python is the software that runs Python programs on your computer. On Windows, the current official setup uses the Python install manager to install and manage Python versions.', analogy: 'Think of the install manager as a helper that downloads and keeps your Python tools organised. You install the helper first, then use it to install Python itself.', guide: installationGuide, explain: ['Download software only from the official python.org website or the Microsoft Store.', 'The install manager and the Python runtime are two related but separate parts.', 'After installation, check the version in a terminal before moving on to your first program.'] };
  const source = moduleId === 'turtle' ? turtleCode[topic] : moduleId === 'tkinter' ? tkinterCode[topic] : moduleId === 'ai' ? aiExamples[topic] : pythonExamples[topic];
  if (source) {
    const [code, output, explanation] = Array.isArray(source) ? source : [source, moduleId === 'turtle' ? 'A Turtle graphics window opens and draws the shape.' : 'A Tkinter application window opens. Run this example with desktop Python.', 'Read the instructions in order and notice how this example demonstrates the topic.'];
    const definitions = {
      python: `This lesson explains ${topic.toLowerCase()}. It is one of the building blocks you can combine to create useful Python programs.`,
      turtle: `${topic} is a Turtle Graphics skill. It tells the turtle how to move, turn, draw, or change the appearance of its artwork.`,
      tkinter: `${topic} is part of building a desktop application with Tkinter. It helps the program display information or respond to the person using the window.`,
      ai: `${topic} introduces one idea used in beginner AI projects. We will explore it with a small, safe Python example.`
    };
    const analogies = {
      python: `Imagine you are building a small game. ${topic} is one tool in your coding toolbox. Try changing the example and observe how the result changes.`,
      turtle: `Imagine giving a tiny robot artist instructions. ${topic} is one way to guide its pen and create a drawing.`,
      tkinter: `Imagine designing a small school app. ${topic} helps you decide what the window shows or how it reacts when someone uses it.`,
      ai: `Imagine teaching a helpful digital assistant how to respond. ${topic} is one small idea that can help make the assistant more useful.`
    };
    return { type: moduleId === 'python' || moduleId === 'ai' ? 'python' : 'desktop-python', definition: definitions[moduleId], analogy: analogies[moduleId], code, output, explain: [explanation, moduleId === 'turtle' ? 'This example uses the turtle module, so run it with Python on a computer that supports Turtle Graphics.' : moduleId === 'tkinter' ? 'This example creates a desktop window. Run it with Python installed on your computer; the browser editor cannot open Tkinter windows.' : 'Change one value or instruction, run the program again, and compare the result.', 'Connect the result to the lesson title: identify the instruction that demonstrates this skill.'] };
  }
  return { type: 'python', definition: `${topic} is an important idea in ${moduleId === 'turtle' ? 'Turtle Graphics' : moduleId === 'tkinter' ? 'Tkinter GUI programming' : moduleId === 'ai' ? 'beginner AI projects' : 'Python Foundations'}. It helps you build a program one understandable step at a time.`, analogy: `Think of ${topic.toLowerCase()} as one tool in your project kit. First learn what it does, then use it as part of a bigger project.`, code: `topic_name = ${JSON.stringify(topic)}\nprint("Today I am learning:")\nprint(topic_name)`, output: `Today I am learning:\n${topic}`, explain: ['The first line stores the lesson name in a variable.', 'The print() function displays the text and the stored value.', 'Try changing the topic_name value and run the program again.'] };
}

export function getLessonContent(topic, moduleId) {
  return makeContent(topic, moduleId);
}
