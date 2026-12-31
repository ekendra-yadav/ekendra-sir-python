// topic: [[heading, explanation, code?], ...]
export const detailedContent = {
    'What is programming?': [
        ['Programs and instructions', 'Programming means writing clear instructions for a computer. A program is a saved set of these instructions. The computer does exactly what you write, not what you meant.'],
        ['Order matters', 'Python runs a file from the top line to the bottom line. Swapping two lines can change the result.', 'print("Wear socks")\nprint("Wear shoes")'],
        ['Input, process, output', 'Most programs take information (input), work on it (process) and show a result (output). A calculator takes numbers, adds them and displays the total.', 'a = 4\nb = 5\nprint(a + b)   # 9']],
    'What is Python and where is it used?': [
        ['About Python', 'Just like we use languages such as English or Nepali to talk to each other, we use a special computer language—called Python—to talk to a computer and give it instructions. Created by Guido van Rossum in 1991, Python is designed to read almost like plain English instead of confusing robot code. Writing Python feels a lot like writing a simple, step-by-step recipe that your computer can follow right away.'],
        [
            'Where it is used',
            'Because Python is so simple to read and write, people all over the world use it like digital Lego blocks to build amazing things—from popular websites like YouTube (using Django and Flask) and fun video games (using Pygame) to smart artificial intelligence (AI) that can chat with you, data analysis tools (using pandas) that help scientists explore space, and everyday automation for school projects.'
        ]
        ,
        [
            'Why beginners like it',
            'With Python, you need very little code to see awesome results right away. Even if you have never written a single line of code before, you can make the computer show a message on your screen with just one simple line—almost like typing a regular English sentence. Because there are fewer tricky symbols and confusing rules to memorize, you can spend less time fixing mistakes and more time being creative and bringing your ideas to life!'
        ]
    ],
    'Writing and running the first Python program': [
        ['Steps', '1) Open your editor. 2) Create hello.py. 3) Type the code. 4) Save. 5) Run it.', 'print("Hello, World!")'],
        ['Run from the terminal', 'Open the terminal in the file’s folder and type the command below. On some computers use py or python3.', 'python hello.py'],
        ['Common mistakes', 'Python is case-sensitive, so Print() is an error. Text must be inside matching quotes.', 'Print("Hi")   # NameError\nprint("Hi")   # correct']],
    'Installing Python': [
        ['Before you start', 'Ask an adult before installing software. Download only from python.org.'],
        ['Add to PATH', 'If the installer shows an “Add Python to PATH” option, select it so the terminal can find Python.'],
        ['Check it worked', 'Open Command Prompt and check the version.', 'python --version']],
    'Introduction to IDE / Vs code': [
        ['What is an IDE?', 'An IDE (Integrated Development Environment) puts an editor, a Run button, a terminal and error hints in one place. VS Code is an editor that works like an IDE once you add extensions.'],
        ['Set up VS Code', 'Install VS Code, open Extensions, search for “Python” (by Microsoft) and install it.'],
        ['Useful shortcuts', 'Ctrl+S saves, Ctrl+/ comments a line, and Ctrl+` opens the terminal.']],
    'Creating, saving, and running a Python file': [
        ['File names', 'End the name with .py. Use lowercase letters and underscores, such as my_game.py. Do not name a file turtle.py or tkinter.py, because it hides the real module.'],
        ['Save before running', 'Running uses the saved file. If you forget to save, you see the old result.'],
        ['Folders', 'Keep your practice files in one folder so they are easy to find.', 'python my_game.py']],
    'Creating and naming variables': [
        ['What is a variable?', 'A variable is a name that refers to a value. You create it with = and do not need to declare a type.', 'name = "Asha"\nage = 12'],
        ['Naming rules', 'Start with a letter or underscore. Use only letters, digits and underscores. No spaces, and no keywords such as for or if.', 'total_marks = 90   # valid\n# 2marks = 90      # invalid'],
        ['Case-sensitive', 'age, Age and AGE are three different variables.']],
    'Assigning and updating values': [
        ['Assignment', 'The = sign stores the value on the right in the name on the left.', 'score = 10'],
        ['Updating', 'The right side is worked out first, then stored.', 'score = score + 5   # 15\nscore += 5          # 20\nscore -= 2          # 18'],
        ['Many at once', 'You can assign or swap several values in one line.', 'x, y = 1, 2\nx, y = y, x\nprint(x, y)   # 2 1']],
    'Single-line and multi-line comments': [
        ['Single-line', 'Text after # is ignored by Python. Use it to explain why the code does something.', '# area of a square\narea = 5 * 5'],
        ['Several lines', 'Put # on each line. A triple-quoted string is also used for notes; as the first line of a function it is its docstring.', '# Line one\n# Line two'],
        ['Disable code', 'Comment out a line to test a program without it.', '# print("skip me")']],
    'int, float, str, complex and bool': [
        ['Numbers', 'int holds whole numbers, float holds decimals, and complex has a real and an imaginary part written with j.', 'a = 7\nb = 3.5\nc = 2 + 3j'],
        ['Text', 'str holds text inside single or double quotes.', 'city = "Pokhara"'],
        ['Boolean', 'bool is either True or False, with a capital first letter.', 'is_open = True\nprint(5 > 3)   # True']],
    'Checking data types using type()': [
        ['type()', 'type(value) tells you the data type of a value or variable.', 'print(type(10))     # <class \'int\'>\nprint(type("10"))   # <class \'str\'>'],
        ['Why it helps', '"10" looks like a number but is text, so "10" + "10" gives 1010.'],
        ['isinstance()', 'Use it to ask a yes or no question about a type.', 'print(isinstance(2.5, float))   # True']],
    'Examples of different data types': [
        ['A student record', 'Real programs use several types together.', 'name = "Ravi"      # str\nage = 12           # int\nheight = 1.45      # float\nhas_id = True      # bool'],
        ['Collections', 'Python also has list, tuple, set and dict. You will study them under Data Structures.', 'marks = [80, 92]\nstudent = {"name": "Ravi"}']],
    'Implicit type conversion': [
        ['Automatic conversion', 'Python sometimes converts a type for you so that no detail is lost. Adding an int and a float gives a float.', 'total = 5 + 2.0\nprint(total, type(total))   # 7.0 float'],
        ['Limits', 'Python does not join text and numbers automatically.', '"Age: " + 12   # TypeError']],
    'Explicit conversion using int(), float(), bool() and str()': [
        ['You choose the type', 'Call the type name like a function.', 'int("25")     # 25\nfloat("2.5")  # 2.5\nstr(100)      # "100"'],
        ['Watch out', 'int(3.9) cuts off the decimal and gives 3. int("abc") raises ValueError.'],
        ['bool()', '0, empty text and empty collections are False. Most other values are True, including "False".', 'bool(0)        # False\nbool("False")  # True']],
    'Converting input values for calculations': [
        ['input() returns text', 'Even if the user types a number, you get a str.', 'a = input("Number: ")\nprint(a + a)   # 5 becomes 55'],
        ['Convert first', 'Wrap input() in int() or float().', 'a = int(input("Number: "))\nprint(a + a)   # 10']],
};

Object.assign(detailedContent, {
    'Positive and negative indexing': [['Index numbers', 'Every character in a string has a position. Counting starts at 0 from the left.', 'w = "PYTHON"\nprint(w[0], w[2])     # P T'], ['Negative index', '-1 is the last character, -2 the one before it.', 'print(w[-1], w[-2])   # N O'], ['Out of range', 'Asking for a position that does not exist gives IndexError.']],
    'String slicing using start, stop, and step': [['Slice', 'w[start:stop] takes characters from start up to, but not including, stop.', 'w = "PYTHON"\nprint(w[0:3])    # PYT\nprint(w[3:])     # HON'], ['Step', 'A third number jumps through the string. -1 reverses it.', 'print(w[::2])    # PTO\nprint(w[::-1])   # NOHTYP']],
    'Finding string length using len()': [['len()', 'len() counts characters, including spaces.', 'print(len("Hi there"))   # 8'], ['Last index', 'The last index is len(text) - 1.']],
    'Displaying output using print()': [['print()', 'Shows text or values on the screen.', 'print("Hello", 5)    # Hello 5'], ['sep and end', 'sep sets what goes between items. end sets what comes after them.', 'print("a", "b", sep="-")   # a-b\nprint("Hi", end=" ")\nprint("there")             # Hi there']],
    'Taking user input using input()': [['input()', 'Pauses the program and waits for the user to type and press Enter.', 'name = input("Your name? ")\nprint("Hello", name)'], ['Always text', 'The result is a str. Use int() for whole numbers.', 'age = int(input("Age? "))']],
    'Formatting output': [['f-strings', 'Put f before the quotes and write variables inside { }.', 'name = "Sita"\nprint(f"Hi {name}")'], ['Decimals', ':.2f shows two decimal places.', 'price = 45.5\nprint(f"{price:.2f}")   # 45.50']],
    'Arithmetic and assignment operators': [['Arithmetic', '+ - * do basic maths. / divides, // drops the decimal part (rounds down), % gives the remainder, ** is power.', 'print(7/2, 7//2, 7%2, 2**3)   # 3.5 3 1 8'], ['Short forms', '+=, -=, *= and /= update a variable.', 'x = 10\nx *= 3   # 30']],
    'Comparison operators': [['Compare', '==, !=, >, <, >= and <= answer True or False.', 'print(5 >= 3)   # True'], ['= and ==', '= stores a value. == checks whether two values are equal.']],
    'Logical operators': [['and, or, not', 'and needs both sides true. or needs at least one. not flips the answer.', 'age = 13\nprint(age > 10 and age < 15)   # True\nprint(not age > 10)            # False']],
    'if, elif, and else': [['Decisions', 'Python checks conditions from top to bottom and runs the first true block.', 'marks = 72\nif marks >= 80:\n    print("A")\nelif marks >= 60:\n    print("B")\nelse:\n    print("Keep practising")'], ['Indentation', 'End the condition line with : and indent the block by 4 spaces.']],
    'Nested if statements': [['if inside if', 'The inner condition is checked only when the outer one is true.', 'has_ticket = True\nage = 14\nif has_ticket:\n    if age >= 13:\n        print("Enter")'], ['Keep it simple', 'Too many levels are hard to read.']],
    'Combining conditions using logical operators': [['One line, many checks', 'Join conditions with and or or.', 'day = "Saturday"\nif day == "Saturday" or day == "Sunday":\n    print("Weekend")'], ['Brackets', 'Use ( ) to show which part is checked first.']],
    'for loops and range()': [['for loop', 'Repeats once for each item.', 'for letter in "abc":\n    print(letter)'], ['range()', 'range(start, stop, step) makes numbers. stop is not included.', 'for i in range(1, 6):\n    print(i)        # 1 to 5']],
    'while loops': [['while', 'Repeats as long as the condition is true.', 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1'], ['Infinite loop', 'If the condition never becomes false, the loop does not stop. Press Ctrl+C in the terminal.']],
    'Nested loops': [['Loop in a loop', 'The inner loop runs fully for every round of the outer loop.', 'for row in range(3):\n    for col in range(4):\n        print("*", end="")\n    print()'], ['Count', '3 rows × 4 columns prints 12 stars.']],
    'Using break to stop a loop': [['break', 'Leaves the loop at once.', 'for n in range(1, 10):\n    if n == 4:\n        break\n    print(n)     # 1 2 3']],
    'Using continue to skip an iteration': [['continue', 'Skips the rest of this round and moves to the next.', 'for n in range(1, 6):\n    if n == 3:\n        continue\n    print(n)     # 1 2 4 5']],
    'Loop control in simple programs': [['Password check', 'break ends the loop when the answer is right.', 'while True:\n    p = input("Password: ")\n    if p == "yca":\n        break\n    print("Try again")']],
    'Defining and calling functions': [['Function', 'A named block of code you can reuse. def creates it.', 'def greet():\n    print("Namaste!")'], ['Calling', 'The code runs only when you call the name with ( ).', 'greet()\ngreet()']],
    'Parameters and arguments': [['Difference', 'A parameter is the name in the definition. An argument is the value you pass.', 'def greet(name):      # parameter\n    print("Hi", name)\ngreet("Ram")          # argument'], ['Default value', 'Used when no argument is given.', 'def greet(name="friend"):\n    print("Hi", name)']],
    'Return values': [['return', 'Sends a result back and ends the function.', 'def add(a, b):\n    return a + b\ntotal = add(2, 3)   # 5'], ['return and print', 'print only shows a value. return lets you use it later.']],
    'Lists and list operations': [['List', 'An ordered, changeable collection in [ ].', 'fruits = ["apple", "mango"]\nfruits.append("banana")\nfruits[0] = "kiwi"'], ['Useful tools', 'append() adds, remove() deletes, sort() orders, len() counts.']],
    'Tuples and sets': [['Tuple', 'Ordered but cannot be changed. Written with ( ).', 'point = (3, 4)'], ['Set', 'No duplicates and no fixed order. Written with { }.', 's = {1, 2, 2, 3}\nprint(len(s))   # 3']],
    'Dictionaries and key-value pairs': [['Dictionary', 'Stores values under keys.', 's = {"name": "Anu", "age": 13}\nprint(s["name"])'], ['Add and loop', 'Assign a new key to add it. items() gives keys and values.', 's["city"] = "Butwal"\nfor key, value in s.items():\n    print(key, value)']],
    'Common syntax and runtime errors': [['Syntax error', 'The code breaks Python’s writing rules, so it does not start. Example: a missing : or bracket.'], ['Runtime error', 'The program starts, then fails.', 'print(10 / 0)     # ZeroDivisionError\nprint(scroe)      # NameError'], ['Reading errors', 'Look at the last line first, then the line number.']],
    'try and except blocks': [['Catch errors', 'Code in try runs. If that error happens, except runs instead of crashing.', 'try:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print("Cannot divide by zero")'], ['finally', 'A finally block runs in both cases.']],
    'Handling invalid user input': [['Ask again', 'Repeat until the input can be converted.', 'while True:\n    try:\n        age = int(input("Age: "))\n        break\n    except ValueError:\n        print("Type a whole number")']],
    'Opening and closing files': [['open()', 'Opens a file. "w" creates it, or erases what it had.', 'f = open("notes.txt", "w")\nf.write("Hello")\nf.close()'], ['Why close', 'Closing saves your changes and frees the file.']],
    'Reading and writing text files': [['Write', '\\n starts a new line.', 'with open("notes.txt", "w") as f:\n    f.write("Line 1\\n")'], ['Read', 'read() returns the whole text.', 'with open("notes.txt") as f:\n    print(f.read())']],
    'File modes and with open()': [['Modes', '"r" reads, "w" overwrites, "a" adds to the end, "x" creates only a new file.', 'with open("notes.txt", "a") as f:\n    f.write("More")'], ['with', 'Closes the file automatically, even after an error.']],
});
