import type { QuestionBankItem } from '../types/planner.ts';

interface QuestionBankSeedEntry {
  id: string;
  subjectId: string;
  unitNumber: number;
  marks: number;
  question: string;
  btLevel: string;
}

const DEFAULT_SEED_TS = 1766335000000;

export const QUESTION_BANK_SEED: QuestionBankSeedEntry[] = [
  {
    "id": "qb_progc_u1_m2_1",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "State the meaning of a programming paradigm.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_2",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "List any two application areas in which the C language is commonly used.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_3",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Evaluate why the following program does not compile and state the correction. #include int main() { int a = 5 printf(\"%d\", a); return 0; }",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_4",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "List the purpose of the main() function in a C program.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_5",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Name the basic data types available in C.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_6",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "State the need for constants in a program, giving one example each of an integer constant and a character constant.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_7",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Summarize enumeration constants and how they make a program easier to read.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_8",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Give the meaning of a keyword in C and identify the keywords among int, total and while.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_9",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Compute the value of 17 % 5 and state what the % operator computes.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_10",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Apply the precedence rules to 10 + 2 * 3 to identify the operator evaluated first and compute the result.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_11",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "List the associativity of operators and justify why a = b = 5 works, stating the direction in which the assignment operator is evaluated.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_12",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Evaluate why the statement x + 5 = y; gives a compilation error and suggest a correction.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_13",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Compute the output printed by int x = 7 / 2; printf(\"%d\", x);",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_14",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Write the scanf statement that reads a floating-point value into the variable price.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_15",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "List the format specifiers used for int, float and char.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_16",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Compute the value of a after a += 5; when a = 10, and name the type of assignment used.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_17",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "State the syntax of the if-else statement.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_18",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "what is the purpose of the break statement inside a switch case.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_19",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Apply loop tracing to find the output of for (i = 1; i <= 3; i++) printf(\"%d \", i);",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m2_20",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Identify the situation in which the body of a do-while loop executes at least once",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_1",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Outline the sections of a C program in the order they appear and describe the purpose of each section. Include a short example program.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_2",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Write a C program for a bank that reads the principal, rate and time and prints the simple interest. Compute the output for principal 1000, rate 5 and time 2.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_3",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "List the basic data types provided by C with their sizes and format specifiers, and describe the different kinds of constants with one example of each.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_4",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Let a = 10, b = 5 and c = 2. Apply precedence and associativity to evaluate each expression step by step and compute its value. (i) a + b * c - a / b (ii) a > b && b > c || c == 0",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_5",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Describe the arithmetic, relational and logical operators provided by C. Include an example expression for each group.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_6",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Write a program using nested if statements to check whether a year entered by the user is a leap year, using relational and logical operators.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_7",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Explain the syntax and flow of the if, if-else and if-else-if statements. Support each with an example.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_8",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Describe the working of the switch statement and explain the roles of break and default. Support with an example.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_9",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Explain the working of the for, while and do-while loops, stating the syntax of each with an example.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m8_10",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Analyse the output of the following code and show step by step how it is obtained. for (i = 1; i <= 3; i++) { for (j = 1; j <= i; j++) printf(\"*\"); printf(\"\\n\"); }",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m16_1",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Explain in detail the main programming paradigms (procedural, object-oriented and functional) and the application areas of the C language, with a short note on every application.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m16_2",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Describe the working of the input/output statements printf, scanf, getchar and putchar in C and explain how assignment statements are used with them. Illustrate with syntax and examples.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m16_3",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Develop a complete C program for an electricity board that charges ₹3 per unit for the first 100 units, ₹5 per unit for the next 100 units and ₹8 per unit above 200 units. The program reads the units consumed and prints the bill amount. Compute the output for 50, 150 and 250 units.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m16_4",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Analyse the requirements of a bank ATM that offers Check Balance, Deposit, Withdraw and Exit, and develop a menu-driven C program using a do-while loop and switch. A withdrawal larger than the balance must be rejected.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u1_m16_5",
    "subjectId": "progc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Explain the syntax and flow of the decision making statements (if, if-else, nested if, if-else-if and switch) and the looping statements (for, while and do-while). Include one example for each.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_1",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "State the definition of an array.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_2",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Analyse why the code int a[5]; for (i = 1; i <= 5; i++) a[i] = i; does not work correctly and state how it is corrected.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_3",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Write the declaration of a float array that stores 10 prices.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_4",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Compute the contents of the array declared as int c[5] = {1, 2};",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_5",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Compute the number of bytes occupied by int a[10] if an int takes 4 bytes.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_6",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Apply array indexing to find the output of int a[5] = {10,20,30,40,50}; printf(\"%d\", a[1] + a[3]);",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_7",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Give the declaration of a two dimensional integer array with 3 rows and 3 columns.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_8",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Compute the value of a[1][2] in int a[2][3] = {{1,2,3},{4,5,6}};",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_9",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "State the meaning of a string in C.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_10",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "State the role of the null character '\\0' in a string.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_11",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Determine the size of the array created by char city[] = \"Chennai\"; and give the reason.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_12",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Why & is not used with the array name in scanf(\"%s\", name);",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_13",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Summarize what is stored in name when scanf(\"%s\", name) is given the input Ravi Kumar.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_14",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Write the syntax of fgets to read a line of up to 49 characters into name.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_15",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Evaluate why the condition if (s1 == s2) does not compare the strings correctly for char s1[10] = \"Hi\", s2[10] = \"Hi\"; and name the function that should be used.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_16",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Indicate the effect of strcpy(s1, s2);.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_17",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Specify the condition that s1 must satisfy when strcat(s1, s2) is used.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_18",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "State the value returned by strcmp when two strings are equal.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_19",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Apply the rules of enumeration to compute the values of A, B and C in enum {A = 5, B, C}; and state what an enumerated data type is.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m2_20",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Write the declaration of an array that stores 5 names of at most 19 characters each and show how the 3rd name is accessed.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_1",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "State the syntax for declaring and initializing one dimensional and two dimensional arrays, and list the rules that apply to array indexing. Support with examples.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_2",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Write a program for a shop that reads n item prices into an array and prints the largest and the smallest price.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_3",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Explain the working of linear search. Take the array {10, 25, 30, 45, 50} and the key 30 to show how the position is found.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_4",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Analyse bubble sort by writing a program that sorts the array {5, 3, 4, 1, 2} in ascending order, and show the array after the first pass.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_5",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Describe how a two dimensional array is stored and accessed, and illustrate how the elements of a 2×3 matrix are read and printed with nested loops.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_6",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Explain the rule for multiplying two matrices and the condition their sizes must satisfy, and demonstrate it by working out the product of two 2×2 matrices step by step.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_7",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "List the ways in which a string can be initialized in C and state the role of the null character and of the format specifier %s. Support with examples.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_8",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Develop a program that counts the vowels in a string and another program that checks whether a string is a palindrome.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_9",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "State the syntax of the enumerated data type, list its default values and describe how our own values can be assigned. Support with an example.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m8_10",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Write a program that reads the names of 5 students into an array of strings and displays them in alphabetical order.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m16_1",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 16,
    "question": "Describe the syntax and give an example of each of the following: one dimensional array, two dimensional array, string, array of strings and enumerated data type.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m16_2",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 16,
    "question": "Explain how the common operations on a two dimensional array are carried out: reading and printing a matrix, matrix addition, transpose and matrix multiplication. Include the algorithm and an example program for each.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m16_3",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 16,
    "question": "Describe how strings are read and written in C using scanf, gets, fgets, printf and puts, and explain how strlen, strcpy, strcat and strcmp work. Include a complete example program.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m16_4",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 16,
    "question": "Develop a menu-driven program for a teacher who stores n marks in a one dimensional integer array, with the options display, sum, linear search, reverse and sort in ascending order.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u2_m16_5",
    "subjectId": "progc",
    "unitNumber": 2,
    "marks": 16,
    "question": "Analyse the requirements of a class with n students, each writing 5 subjects, and develop a complete program using a two dimensional array that reads the marks, finds each student's total and average, and prints the roll number of the class topper.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_1",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "State the definition of a function and give one advantage of using functions.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_2",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "List the purpose of a function prototype and write the prototype of a function add that takes two integers and returns an integer.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_3",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "State the general syntax of a function definition and a function call.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_4",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Apply the terms actual argument and formal parameter to r = add(a, b); and int add(int x, int y), and name each.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_5",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Define the meaning of the void return type and mention where it is used.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_6",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Evaluate why the statement y = pow(2, 3); gives an error while compiling or linking, and state how the likely reasons are corrected.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_7",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Compute the values of ceil(4.2) and floor(4.8).",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_8",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "State the definition of recursion.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_9",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Why every recursive function needs a base case.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m2_10",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Compute the value returned by gcd(12, 18) for int gcd(int a,int b){ if(b==0) return a; return gcd(b, a%b); }",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_1",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain how recursion works with a base case and a recursive case, and illustrate how the calls are made and returned for fact(4) when the factorial function is written recursively.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_2",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Analyse the recursive approach by writing a recursive function to find the GCD of two numbers, and show how the calls proceed for gcd(48, 18).",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_3",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "List the four types of user defined functions based on arguments and return value, and give the prototype and an example for each.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_4",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Write a program that uses a function isPrime(n) to check whether a given number is prime.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_5",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Design the main() function of a calculator with the functions add, sub, mul and divide so that the correct function is called for the operator chosen by the user.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_6",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "State the syntax of a function definition, a function prototype and a function call, and list the parts of each. Support with an example.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_7",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "List four commonly used functions each from math.h, string.h and ctype.h, and describe what each does with the result for an example.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_8",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain how the Fibonacci number at position n is computed using recursion, and illustrate how the recursive calls proceed for fib(4).",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_9",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Describe how the sum of the first n natural numbers and x raised to the power y are computed using recursion. Include the recursive definition and a short example for each.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m8_10",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Develop a program that reads a string and uses ctype.h functions (isalpha, isdigit, toupper) to count the alphabets and digits and to print the string in upper case.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m16_1",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 16,
    "question": "Describe the syntax and give an example of each of the following: function prototype, function definition, function call, recursive function and built-in math function. Name the four types of user defined functions.",
    "btLevel": ""
  },
  {
    "id": "qb_progc_u3_m16_2",
    "subjectId": "progc",
    "unitNumber": 3,
    "marks": 16,
    "question": "Explain how pass by value and pass by reference work, as seen in swap programs, and describe how arrays and strings are passed to functions.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_1",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Who wrote the book \"A Comparative Grammar of the Dravidian Languages\"? In which year?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_2",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Who called India an 'Exhibition of Languages'?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_3",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Who was the first to mention the word 'Dravidam'?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_4",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "How many types of language families are there? What are they?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_5",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What are the South Dravidian languages?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_6",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What is a classical language?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_7",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What are the qualifications of a classical language?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_8",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What are the 11 qualifications (components) of a classical language?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_9",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What are the Pathinenmelkanakku books?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_10",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What are the Ettuthogai books?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_11",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What is management?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_12",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Which is the first epic and the first religious epic to appear in Tamil?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_13",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What are the Five Major Epics (Aimperum Kaappiyangal)?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_14",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Which is the first epic composed in Viruthappa meter?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_15",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Who first used the terms 'Aimperum Kaappiyam' and 'Ainchiru Kaappiyam'?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_16",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Who compiled the Nalayira Divya Prabandham? How many people sang it?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_17",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What is Chitrilakkiyam (Minor Literature)?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_18",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "What is Kalambagam?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_19",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Write some of the major works of Bharathidasan.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m2_20",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 2,
    "question": "Who are the trio that sang the Thevaram?",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m8_1",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 8,
    "question": "Write an essay on the Dravidian language family.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m8_2",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 8,
    "question": "Explain the classifications of Dravidian languages with examples.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m8_3",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 8,
    "question": "Write about the qualities of leadership described by Thiruvalluvar with examples.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m8_4",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 8,
    "question": "Analyze the statement regarding the Twin Epics (Irattai Kappiyangal).",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m8_5",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 8,
    "question": "Explain the secular nature of Sangam literature.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_1",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Write an essay on the Indian language families.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_2",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Explain the types of Minor Literature (Sitrilakkiyangal) with examples",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_3",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Write about the contribution of Bharathiyar and Bharathidasan to Tamil literature.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_4",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Establish the management concepts in Thirukkural through Valluvar's teachings.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_5",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Write about the contribution of the Alvars to Tamil literature.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_6",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Write about the Twelve Thirumurais (Panniru Thirumurai).",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_7",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Explain 'Charity of Sharing' (Pakirthal Aram) with evidence from Sangam literature.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_8",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Explain how Tamil is a classical language with evidence.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_9",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "List the 41 Classical texts (Semmozhi Noolgal).",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u1_m16_10",
    "subjectId": "tamil",
    "unitNumber": 1,
    "marks": 16,
    "question": "Explain Aimperum Kappiyam.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u2_m2_1",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "நடுகல் என்றால் என்ன?\nWhat is a Nadukal (Hero Stone)?",
    "btLevel": "CO2 L1"
  },
  {
    "id": "qb_tamil_u2_m2_2",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "ஓவியங்களின் வகைகள் மூன்றினை கூறுக.\nMention three types of paintings.",
    "btLevel": "CO2 L1"
  },
  {
    "id": "qb_tamil_u2_m2_3",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "நவீனச் சிற்பக் கலைஞர்களின் பெயர்களைக் குறிப்பிடுக.\nMention the names of modern sculptors.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_4",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "சங்ககால நடுகற்கள் காணப்படும் இடங்கள் யாவை?\nWhere are the hero stones of the Sangam era found?",
    "btLevel": "CO2 L1"
  },
  {
    "id": "qb_tamil_u2_m2_5",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "ஐம்பொன் சிலை (பஞ்சலோகம்) என்றால் என்ன?\nWhat is an Aimpon idol (Panchaloha)?",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_6",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "சுடுமண் சிற்பங்கள் என்றால் என்ன?\nWhat are terracotta sculptures?",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_7",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "பழங்குடியினர் தயாரிக்கும் கைவினைப் பொருட்கள் சிலவற்றை கூறுக.\nMention some handicrafts made by tribal people.",
    "btLevel": "CO2 L1"
  },
  {
    "id": "qb_tamil_u2_m2_8",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "இசைக்கருவிகள் எத்தனை வகைப்படும்? அவை யாவை?\nHow many types of musical instruments are there? What are they?",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_9",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "இசைக்கருவிகளில் நரம்புக்கருவிகள் சிலவற்றைக் கூறுக.\nName some stringed musical instruments.",
    "btLevel": "CO2 L1"
  },
  {
    "id": "qb_tamil_u2_m2_10",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "திருவள்ளுவர் சிலை எங்கு அமைக்கப்பட்டுள்ளது?\nWhere is the Thiruvalluvar statue located?",
    "btLevel": "CO2 L1"
  },
  {
    "id": "qb_tamil_u2_m2_11",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "நாட்டுப்புற தெய்வங்கள் குறித்து எழுதுக.\nWrite about folk deities.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_12",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "தோல் இசைக்கருவிகள் சிலவற்றைத் தருக.\nGive examples of some skin (percussion) musical instruments.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_13",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "யாழின் வகைகளை அவற்றின் நரம்புகளின் எண்ணிக்கையுடன் எழுதுக.\nWrite down the types of Yazh along with the number of their strings.",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m2_14",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "சீவாளி என்றால் என்ன?\nWhat is a Seavali?",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m2_15",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "ராஜ வாத்தியம் என்று அழைக்கப்படும் வாத்தியம் எது? யாருடைய ஆட்சியில் இது தமிழகத்திற்குள் வந்தது?\nWhich instrument is called the Raja Vaathiyam (King of Instruments)? During whose reign did it enter Tamil Nadu?",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_16",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "தமிழர் வாசித்த முதல் இசைக் கருவி மற்றும் தோலிசைக் கருவிகளின் தாய் எது?\nWhat is the first musical instrument played by Tamils and what is the mother of skin instruments?",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m2_17",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "புடைப்புச் சிற்பங்கள் என்றால் என்ன?\nWhat are relief sculptures (Pudaippu Sirpangal)?",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m2_18",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "தமிழ்நாட்டில் நடுகற்கள் கிடைக்கும் இடங்களைக் கூறுக.\nName the places in Tamil Nadu where hero stones are found.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_19",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "கஞ்சக்கருவிகள் என்றால் என்ன? சான்று தருக.\nWhat are idiophones / metallic percussion instruments (Kanja Karuvigal)? Give examples.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m2_20",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 2,
    "question": "திருவள்ளுவர் சிலை எவ்வாறு பராமரிக்கப்படுகிறது ?\nHow is the Thiruvalluvar Statue maintained?",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m8_1",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 8,
    "question": "திருவள்ளுவர்சிலைஅமைப்பின்தொழில்நுட்பத்தினைவிவரிக்கவும்.\nDescribe the technical craftsmanship involved in the construction of the Thiruvalluvar Statue.",
    "btLevel": "CO1 L1"
  },
  {
    "id": "qb_tamil_u2_m8_2",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 8,
    "question": "நடுகல்என்றால்என்ன?அதன்நோக்கங்களையும்அமைப்பினையும் விளக்குக.\nWhat is a hero stone (Nadugal)? Explain its objectives and structure.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m8_3",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 8,
    "question": "இசை கருவிகளின் அரசி என வீணை அழைக்கப்படுவதன் காரணம் ஆய்க.\nAnalyze the reason why the Veena is called the \"Queen of Musical Instruments.\"",
    "btLevel": "CO2 L4"
  },
  {
    "id": "qb_tamil_u2_m8_4",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 8,
    "question": "நவீன சிற்பிகள் பற்றியும் அவர்களின் சிற்பங்கள் பற்றியும் கட்டுரை வரைக.\nWrite about folk deities (Naattupura Deivangal), their origins, and methods of worship.",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m8_5",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 8,
    "question": "தமிழர்களின் சமூக வாழ்வில் கோவில்கள் பெறும் இடம் குறித்து ஆராய்ந்து எழுதுக.\nAnalyze and write about the role of temples in the social life of Tamils.",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m16_1",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "பழங்குடியினர் கைவினைப் பொருள்கள் குறித்து விவரிக்க.\nDescribe the handicraft products of tribal people.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m16_2",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "இசைக் கருவிகளின் வகைகளை எடுத்துக்காட்டுடன் விளக்குக.\nExplain the types of musical instruments with examples.",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m16_3",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "தமிழர்களின் பொருளாதார வாழ்வில் கோவில்களின் பங்கு.\nThe role of temples in the economic life of Tamils.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m16_4",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "நாட்டுப்புற தெய்வங்கள் பற்றியும் அவற்றின் தோற்றம் வழிபடும் முறைகள் குறித்தும் எழுதுக.\nWrite about folk deities (Naattupura Deivangal), their origins, and methods of worship.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m16_5",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "தண்ணுமை இசைக்கருவியின் அமைப்பு, வாசிப்பு முறை பற்றி எழுதுக.\nWrite about the structure and playing technique of the Thannumai (Mridangam/percussion instrument).",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m16_6",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "ஐம்பொன் சிலைகளின் செய்முறை பற்றியும், ஐம்பொன் உலோகங்களின் சூட்சம ரகசியத்தையும் விவரி.\nDescribe the manufacturing process of Five-Metal (Aimbhon) idols and explain the subtle secrets of the five metals.",
    "btLevel": "CO2 L3"
  },
  {
    "id": "qb_tamil_u2_m16_7",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "நாதசுவரம் பெயர்க்காரணம் கூறி அதன் அமைப்பு மற்றும் வாசிப்பு முறையினைப் பற்றி விவரி.\nExplain the reason behind the name Nadaswaram, and describe its structure and playing method.",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m16_8",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "தேரின் அமைப்பு மற்றும் பகுதிகள் குறித்து எழுதுக.\nWrite about the structure and parts of a temple car (Chariot / Ther).",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u2_m16_9",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "சுடுமண் சிற்பங்களின் சிறப்பியல்புகளையும்,சுடுமண் நாட்டுப்புற கடவுள் பற்றியும் எழுதுக. Write about the special features of terracotta sculptures and the terracotta folk deities.",
    "btLevel": ""
  },
  {
    "id": "qb_tamil_u2_m16_10",
    "subjectId": "tamil",
    "unitNumber": 2,
    "marks": 16,
    "question": "“மரபு பாறை ஓவியங்கள் பற்றி கட்டுரை வரைக”\n“Write an essay about traditional rock paintings.”",
    "btLevel": "CO2 L2"
  },
  {
    "id": "qb_tamil_u3_m2_1",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "நாட்டுப்புறக் கலை என்றால் என்ன?\nWhat is folk art?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_2",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "நிகழ்த்துக் கலைகள், நிகழ்த்தாக் கலைகள் – வேறுபடுத்துக.\nDifferentiate performing arts from non-performing arts.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m2_3",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "அகக்கூத்து, புறக்கூத்து – வேறுபாடு யாது?\nDistinguish between Agakkoothu and Purakkoothu.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m2_4",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "கட்டியங்காரன் யார்?\nWho is the Kattiyangaran?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_5",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "களரி என்றால் என்ன?\nWhat is \"Kalari\" in Therukoothu?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_6",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "\"கூத்தாடி கிழக்கே பார்ப்பான்\" – பழமொழியின் பொருள் யாது?\nExplain the proverb \"Koothaadi kizhakke paarppaan\".",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m2_7",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "சக்தி கரகம், ஆட்டக் கரகம் – வேறுபாடு கூறுக.\nDifferentiate Sakthi Karagam from Aattak Karagam.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m2_8",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "பம்பை என்றால் என்ன?\nWhat is Pambai?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_9",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "வில்லுப்பாட்டின் வேறு பெயர்கள் யாவை?\nGive other names of Villuppattu.",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_10",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "வருபொருள் உரைத்தல் என்றால் என்ன?\nWhat is \"Varuporul Uraiththal\"?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_11",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "மகுடம் என்பது யாது?\nWhat is Magudam?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_12",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "கணியான் கூத்தில் \"அண்ணாவி\" யார்?\nWho is the \"Annaavi\" in Kaniyan Koothu?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_13",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "ஒயில் என்ற சொல்லின் பொருள் யாது?\nWhat is the meaning of the word \"Oyil\"?",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_14",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "ஒயிலாட்டத்தில் தக்கு, காலம் என்பவை யாவை?\nWhat are Thakku and Kaalam in Oyilattam?",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m2_15",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "தோல்பாவைக் கூத்தின் வேறு பெயர்கள் யாவை?\nGive other names for Tholpavai Koothu.",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_16",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "வளரியின் வேறு பெயர்கள் யாவை?\nGive other names of Valari.",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_17",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "புலியாட்டத்தில் ஆட்டின் பங்கு யாது?\nWhat is the role of the goat in Puliyattam?",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m2_18",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "தமிழர்களின் வீர விளையாட்டுகள் சிலவற்றைக் குறிப்பிடுக.\nMention some of the martial/traditional sports of Tamils.",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_19",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "ஆடவர் விளையாட்டுகள் சிலவற்றை எழுதுக.\nWrite some games played by men.",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m2_20",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 2,
    "question": "மகளிர் விளையாட்டுகள் சிலவற்றைக் கூறுக.\nMention some games played by women.",
    "btLevel": "CO3/L1"
  },
  {
    "id": "qb_tamil_u3_m8_1",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 8,
    "question": "தெருக்கூத்தின் மேடை, ஒளி, ஒலி அமைப்புகளை விவரிக்க.\nDescribe the stage, lighting and sound arrangements of Therukoothu.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m8_2",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 8,
    "question": "வில்லுப்பாட்டின் கட்டமைப்பை (காப்பு விருத்தம் முதல் வாழி வரை) விளக்குக.\nExplain the structure of Villuppattu (from Kaappu Viruththam to Vaazhi).",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m8_3",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 8,
    "question": "குத்து வரிசை, தட்டு வரிசை, பிடி வரிசை, அடி வரிசை – விளக்குக.\nExplain Kuthu, Thattu, Pidi and Adi Varisai.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m8_4",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 8,
    "question": "தமிழர் பண்பாட்டை அடையாளப்படுத்துவதில் கணியான் கூத்து, ஒயிலாட்டம், தோல்பாவைக் கூத்து ஆகியவற்றின் பங்கை மதிப்பிடுக.\nEvaluate the role of Kaniyan Koothu, Oyilattam and Tholpavai Koothu in expressing Tamil identity.",
    "btLevel": "CO3/L5"
  },
  {
    "id": "qb_tamil_u3_m8_5",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 8,
    "question": "நாட்டுப்புறக் கலைகளைப் பாதுகாப்பதில் இளைஞர்களின் பங்கை மதிப்பிடுக.\nAssess the role of youth in preserving folk arts.",
    "btLevel": "CO3/L5"
  },
  {
    "id": "qb_tamil_u3_m16_1",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "நாட்டுப்புறக் கலைகளின் வகைகளையும் கூத்தின் வகைகளையும் விளக்கி, அவற்றின் பண்பாட்டு முக்கியத்துவத்தை விவரிக்க.\nExplain the types of folk arts and Koothu, and describe their cultural significance.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m16_2",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "வில்லுப்பாட்டு, கரகாட்டம், ஒயிலாட்டம் – நிகழ்முறைகளை ஒப்பிட்டு, பண்பாட்டுப் பாதுகாப்பில் அவற்றின் பங்கை ஆய்வு செய்க.\nCompare the performance methods of Villuppattu, Karagattam and Oyilattam and analyse their role in cultural preservation.",
    "btLevel": "CO3/L4"
  },
  {
    "id": "qb_tamil_u3_m16_3",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "கரகத்தின் அமைப்பு, வகைகள், ஆடல் முறை, மரபுகள், துணைக் கலைகளை விளக்குக.\nExplain the structure, types, performance, traditions and supporting arts of Karagattam.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m16_4",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "வில்லுப்பாட்டின் கருவிகள், கட்டமைப்பு மற்றும் தமிழர் வாழ்வில் அதன் தாக்கத்தை ஆராய்க.\nAnalyse the instruments, structure and impact of Villuppattu on Tamil life.",
    "btLevel": "CO3/L4"
  },
  {
    "id": "qb_tamil_u3_m16_5",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "கணியான் கூத்தின் கதை, நோக்கம், மேடை, இசை, ஒப்பனை, ஆடல் முறை, சடங்குகளை விரிவாக விளக்குக.\nElaborate on the story, purpose, stage, music, makeup, performance and rituals of Kaniyan Koothu.",
    "btLevel": "CO3/L3"
  },
  {
    "id": "qb_tamil_u3_m16_6",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "ஒயிலாட்டத்தின் பொருள், ஒப்பனை, இசைக்கருவிகள், ஆடல் முறை, இலக்கணம் ஆகியவற்றை எழுதுக.\nWrite about the meaning, makeup, instruments, performance and grammar of Oyilattam.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m16_7",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "தோல்பாவைக் கூத்தின் தோற்றக் கதை, அரங்கம், திரை, ஒளி, இசை, பாவை தயாரிப்பு, கூத்து முறையை விவரிக்க.\nDescribe the origin, stage, screen, lighting, music, puppet making and performance of Tholpavai Koothu.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m16_8",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "சிலம்பம், வளரி – வரலாற்றுப் பயன்பாடு, தற்காப்பு நிலையை ஒப்பிட்டு எழுதுக.\nCompare the historical use and self-defence value of Silambam and Valari.",
    "btLevel": "CO3/L4"
  },
  {
    "id": "qb_tamil_u3_m16_9",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "தமிழர் விளையாட்டுகளின் நோக்கம், வகைகள், விளையாட்டுப் பாடல்களின் பயன்களை விவரிக்க.\nDescribe the objectives, classification and benefits of game songs in Tamil games.",
    "btLevel": "CO3/L2"
  },
  {
    "id": "qb_tamil_u3_m16_10",
    "subjectId": "tamil",
    "unitNumber": 3,
    "marks": 16,
    "question": "வளரியின் அமைப்பு, பண்புகள், எறியும் முறைகள், பயன்களை எழுதி, பூமராங்குடன் ஒப்பிடுக.\nWrite about Valari's structure, properties, throwing methods and uses, and compare it with the boomerang.",
    "btLevel": "CO3/L4"
  },
  {
    "id": "qb_pfi_u1_s1",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Name any two conducting materials.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s2",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Classify the three types of conducting materials based on resistivity.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s3",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Temperature increases and conductivity decreases in conductors. - Justify.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s4",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Metals are good conductors.-Justify.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s5",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Can we use conducting material as heating elements? - Justify.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s6",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Contrast the relaxation time and collision time.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s7",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Represent drift velocity in terms of applied field.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s8",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Define density of energy states.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s9",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Make use of Fermi distribution function to show that the energy levels above fermi level are unoccupied with required number of electrons at 0K in metals.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s10",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Calculate the value of Fermi distribution function for an energy kT above the Fermi energy",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s11",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "What is Fermi Dirac distribution function?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s12",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Define Fermi energy level.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s13",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "What will happen to Fermi function if temperature increases?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s14",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the probability at which there is 1% probability that a state with energy 0.5eV is above Fermi energy.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s15",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Define Superconductivity.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s16",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "What is Critical temperature (Tc)?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s17",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Compare Soft superconductor and hardsuperconductor.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s18",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "What is high temperature superconductor?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s19",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Depict on the What is meant by persistent current?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s20",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 2,
    "question": "Give any two applications of superconductors.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s21",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 8,
    "question": "Give an outline of the classical free electron theory of metals",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s22",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 6,
    "question": "Discuss the Success and drawbacks of classical free electron theory of metals.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s23",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 8,
    "question": "List the postulates of the classical free electron theory of metals.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s24",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 8,
    "question": "Calculate the relaxation time of conduction electrons in a metal of resistivity 1.25x10 -8 ohm-m if the metal has 2.4x1028 conduction electrons/m3.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s25",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 8,
    "question": "Write a short note on the quantum free electron theory",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s26",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 16,
    "question": "Describe the Fermi- Dirac distribution function and explain the effect of temperature on it and Use the Fermi distribution function to obtain the value of F(E) for E-EF=0.01 eV at 200 K.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s27",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 6,
    "question": "Make use of the expression for Fermi energy at 0K to calculate the carrier concentration in a metal. Give Fermi energy at 0K is 5 eV.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s28",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 16,
    "question": "Deduce an expression for the density of states. Based on that, obtain suitable expression for carrier concentration in metals .",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s29",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 16,
    "question": "Enumerate the various properties of superconducting materials.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s30",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 8,
    "question": "Interpret the phenomenon of superconductivity with their salient properties and discuss the Meissner effect.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s31",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 10,
    "question": "What are cooper pairs? Usig BCS theory, explain qualitatively how superconductivity arises at low temperatures.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s32",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 8,
    "question": "Explain the characteristics of BCS theory.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s33",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 16,
    "question": "Explain the Type I and Type II Superconductors with necessary diagrams. How does a superconductor differ from a normal conductor?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s34",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 10,
    "question": "Describe the High Temperatute Superconductors.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u1_s35",
    "subjectId": "pfi",
    "unitNumber": 1,
    "marks": 16,
    "question": "Write a brief note on magnetic levitation and SQUID with necessary diagram",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s36",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "What is Semiconductor? Give Examples.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s37",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "In what way, the elemental semiconductors are better than compound semiconductors?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s38",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Distinguish between direct and indirect bandgap semiconductors.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s39",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Distinguish between intrinsic and extrinsic semiconductors.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s40",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "The donor density of an n-type germanium sample 1s /m3. The sample is arranged in a Hall experiment having magnetic field of 0.5 tesla and the current density is 500 Ampere/m2. Find the hall voltage if the sample is 3mm wide.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s41",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Define Fermi level.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s42",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "What is doping?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s43",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "The following data are given for an intrinsic Ge at 300K. Calculate the conductivity of the sample. (Given: ni = 2.4×10¹⁹ m⁻³, μe = 0.39 m²V⁻¹s⁻¹, μh = 0.19 m²V⁻¹s⁻¹).",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s44",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "What is the Energy band gap?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s45",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Construct energy band diagram of p-type semiconductor with its energy levels.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s46",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "In an intrinsic semiconductor, the enegy gap is 1.2 eV. Calculate the ratio between conductivity at 600 K and at 300 K.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s47",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "What is meant by donor energy level?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s48",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Why are trivalent impurities called acceptor impurities?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s49",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Define Hall effect.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s50",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "What is a p–n junction?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s51",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Recall the principle of LED.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s52",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Recall the advantages and disadvantages of LEDs.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s53",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Mention few applications of LEDs.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s54",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "What is the principle behind the solar cell?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s55",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 2,
    "question": "Recollect the advantages and disadvantages of Solar cell.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s56",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 8,
    "question": "Write a detailed note on the properties of semiconductors.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s57",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 8,
    "question": "Differentiate between elemental and compound semiconductors with suitable example.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s58",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 16,
    "question": "Obtain an expression for the density of electron (ne) in an intrinsic semiconductor.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s59",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 16,
    "question": "Derive the expression for the concentration of holes (nh) in a pure semiconductor.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s60",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 8,
    "question": "Discuss the variation of Fermi level in an intrinsic semiconductor with temperature.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s61",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 16,
    "question": "Determine the band gap of a semiconductor. How does electricl conductivity vary with temperature for an intrinsic semiconductor.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s62",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 8,
    "question": "Discuss the qualitative theory of extrinsic semiconductors.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s63",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 10,
    "question": "Explain the Hall effect with necessary theory. Derive an expression of Hall coefficient RH for n-type semiconductor.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s64",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 10,
    "question": "Show that for a P-type semiconductor the Hall coefficient RH is given by 1/Pe along with sketches.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s65",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 8,
    "question": "Give a note on the experimental determination of Hall effect with suitable diagram.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s66",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 6,
    "question": "An N-type semiconductor has hall coefficeient of 4.16x10 -4m3C-1. The conductivity is 108 ohm/m.Calculate its charge carrier density",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s67",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 8,
    "question": "Illustrate the applications for Hall effect.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s68",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 6,
    "question": "The Hall coefficient of a specimen of doped silicon is measured to be 3.66x10 -4 m3 coulomb-1. Using the concept of hall effect and also assuming single carrier conduction, calculate the density of charge carriers in the specimen.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s69",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 16,
    "question": "Explain the principle, construction and working of Light Emitting Diode.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u2_s70",
    "subjectId": "pfi",
    "unitNumber": 2,
    "marks": 16,
    "question": "Using the physics of formation of PN junction and generation of electron-hole pair at the junction under illumination, describe the construction and working of solar cell with a neat band diagram.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s71",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Mention any four characteristics of LASER.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s72",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "What is population inversion?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s73",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "For laser action, we need to achieve population- justify.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s74",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "What is pumping? Mention any two pumping methods.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s75",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Why laser is involved in optical fiber communication?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s76",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "What is a semiconductor (homojunction) laser?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s77",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "A semiconductor diode laser has a peak emission of 1.55mm. Find its band gap in eV.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s78",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "What is the role of helium and nitrogen in CO2 laser?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s79",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "How laser is used in bar code scanner?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s80",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Mention any two applications of lasers in cutting and welding.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s81",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 16,
    "question": "Explain the different pumping methods used to achieve population inversion.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s82",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 4,
    "question": "Analyze the modes of vibrations of CO2 molecule",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s83",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 12,
    "question": "Explain the construction and working of Co 2 laser with necessary diagrams.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s84",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 16,
    "question": "Draw a neat sketch and explain the construction, working of Nd: YAG laser by energy level diagram.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s85",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 6,
    "question": "Write a short note on applications of Nd YAG laser in the field of engineeing and Medicine .",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s86",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 10,
    "question": "Explain the principle, construction and working of semiconductor homojunction LASER.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s87",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain the working of barcode scanner with a neat sketch.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s88",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Differentiate spontaneous emission and stimulated emission with suitable diagrams",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s89",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain the construction and working of Co 2 laser with necessary diagrams.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s90",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Draw a neat sketch and explain the construction, working of Nd: YAG laser by energy level diagram.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s91",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain the principle, construction and working of semiconductor homojunction LASER.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s92",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain the working of barcode scanner with a neat sketch.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s93",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Differentiate spontaneous emission and stimulated emission with suitable diagrams",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s94",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Define Optical fiber.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s95",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Calculate the acceptance angle of an optical fiber where the refractive index of core is 1.55 and that of cladding is 1.50.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s96",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "How the optical fiber is classified based on the material and refractive index?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s97",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "A fiber has a core refractive index of 1.50 and cladding of 1.45. Calculate the numerical aperture.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s98",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "What are the main parts of an optical fibre?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s99",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Differentiate the step index fibre and graded index fiber.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s100",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Define the term acceptance angle.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s101",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Define numerical aperture of optical fibre with expression",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s102",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "Highlight the role of optical fiber in communication system.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s103",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 2,
    "question": "What are the conditions for the propagation of light through optical fibers?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s104",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain the structure of optical fiber with suitable diagrams.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s105",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 10,
    "question": "Explain the principle behind the propagation of light through optical fiber.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s106",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 16,
    "question": "Obtain the expression for numerical aperture and acceptance angle with essential sketch.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s107",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 6,
    "question": "In an optical fiber, the core material has refractive index 1.6 and refractive index of cladding material is 1.3. what is the value of critical angle?Also calculate, the value of angle of acceptance cone.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s108",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 16,
    "question": "Examine the different types of optical fiber along with the typical core and cladding diameter and refractive index profile.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s109",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 16,
    "question": "Draw the block diagram of a fiber optic communication system and explain the functions of each component and also mention any four applications of optical fiber.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s110",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Write a short note on the advantages and applications of optical fibers",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s111",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Examine the different types of optical fiber along with the typical core and cladding diameter and refractive index profile.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s112",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Obtain the expression for numerical aperture and acceptance angle with essential sketch.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s113",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Draw the block diagram of a fiber optic communication system and explain the functions of each component and also mention any four applications of optical fiber.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s114",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Explain the principle behind the propagation of light through optical fiber.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u3_s115",
    "subjectId": "pfi",
    "unitNumber": 3,
    "marks": 8,
    "question": "Write a short note on the advantages and applications of optical fibers",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s116",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Define flux density and also give its unit.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s117",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Define Bohr magneton.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s118",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Define the terms magnetic permeability and susceptibility.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s119",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "What is the origin of magnetic moments?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s120",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Which materials have zero net magnetic moment due to dipole cancellation?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s121",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "The magnetic field intensity and susceptibility of a piece of ferric oxide is 10 6 A/m and 1.5x 10-3 respectively. Find the magnetization of the material.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s122",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "What is meant by magnetic domain in ferromagnetic materials?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s123",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Ferromagnetic materials have permanent dipole magnetic moment. But they exhibit no external magnetic field- examine",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s124",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "What is meant by hysteresis in magnetic materials?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s125",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "What do you infer from residual magnetism and how it can be vanished?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s126",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Define energy product and give its importance in the case of permanent magnets.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s127",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Infer the nature of hysteresis in soft and hard magnetic materials.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s128",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "What are ferrites? In what respect ther are superior to ferromagnetic materials?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s129",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Draw the orientation of magnetic moments in ferrites.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s130",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Classify the structures of ferrites.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s131",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Rephrase ferrites and give two examples.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s132",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Define magneto resistance.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s133",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Interpret Giant magneto resistance",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s134",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Write the principle involved in GMR sensor.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s135",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 2,
    "question": "Mention one spintronic device and its use.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s136",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 16,
    "question": "Explain the classification of magnetic materials into diamagnetic, paramagnetic and ferromagnetic materials. Compare their properties with suitable diagrams.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s137",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 10,
    "question": "Write short notes on antiferromagnetic and ferrimagnetic materials along with suitable sketches.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s138",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 16,
    "question": "Describe in detail the domain theory of ferromagnetism and explain the various energies involved in it.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s139",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 6,
    "question": "A magnetic field strength of 2x105 amperes/metre is applied to a paramagnetic material with a relative permeability of 1.01. Calculate the values of B and H.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s140",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 6,
    "question": "Diamagnetic Al2O3 is subjected an external magnetic field of 105 A/m. Determine the magnetization and magnetic flux density in Al2O3. (Susceptibility of Al2O3 = ~5x10-5)",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s141",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 8,
    "question": "Explain the hysteresis phenomenon in ferromagnetic materials.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s142",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 8,
    "question": "Draw and explain the hysteresis curve based on domain theory",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s143",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 10,
    "question": "Differentiate soft and hard magnetic materials with respect to their properties, hysteresis curves and applications.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s144",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 16,
    "question": "Illustrate the structure and properties of ferrites.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s145",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 8,
    "question": "Discuss the applications of ferrites.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s146",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 8,
    "question": "Explain the phenomenon of magnetoresistance",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s147",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 16,
    "question": "Explain the Giant Magneto Resistance (GMR) effect with suitable diagram. Discuss its working principle.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s148",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 6,
    "question": "Discuss the applications of GMR in spintronic devices.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s149",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 16,
    "question": "Discuss the phenomenon of Colossal magnetoresistance (CMR) and their role in spintronics",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u4_s150",
    "subjectId": "pfi",
    "unitNumber": 4,
    "marks": 10,
    "question": "Write short note on spintronics using the concepts of spincharge coupling in metallic systems.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s151",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Define quantum mechanics.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s152",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Derive the de-broglie wavelength of an electron accelerated through a potential V",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s153",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Highlight the concept of matter waves.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s154",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Calculate the equivalent wavelength of an electron moving with a velocity of 3×10 ⁷ m/s.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s155",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "An electron is accelerated by a potential difference of 150 eV. What is the wavelength of that electron wave?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s156",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "State de-Broglie hypothesis.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s157",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "State photoelectric effect.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s158",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "What is Stopping Potential?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s159",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Define work function and threshold frequency.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s160",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Calculate the minimum energy of an electron can possess in an infinitely deep potential well of width 4 nm.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s161",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Differentiate degenerate and non-degenerate energy states.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s162",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Differentiate classical and quantum computing",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s163",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "What do you mean by Qubit?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s164",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Write any four advantages of quantum computing over the classical computing.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s165",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "What are quantum circuits?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s166",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "What is meant by superposition in Quantum compuatation?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s167",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "What do the north and south poles of the Bloch sphere represent?",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s168",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Infer on superposition and entanglement in quantum computing.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s169",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Mention the importance of qubits gates.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s170",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 2,
    "question": "Relate controlled X-gate and controlled Z-gate",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s171",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 8,
    "question": "Write the physical significance of wave function",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s172",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 8,
    "question": "Explain wave–particle duality and derive the de Broglie wavelength of a matter wave.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s173",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 16,
    "question": "Derive the mathematical expressions for schrodinger's time dependent and independent wave equations.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s174",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 16,
    "question": "Discuss the photoelectric effect in detail to find the stopping potential and thresold frequency with necessary diagrams.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s175",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 16,
    "question": "Derive the time independent schrodinger wave equation for one-dimensional case. Also, prove that for a particle enclosed in a one- dimnsional potential box to find the energy eigen value.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s176",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 10,
    "question": "Compare classical compuing and quantum computing",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s177",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 16,
    "question": "Summarize the concept of qubits and write a note on the working of quantum computers based on qubits.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s178",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 16,
    "question": "Explain the concept of the Bloch sphere. Describe the Bloch sphere representation of a single qubit with a suitable example.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s179",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 8,
    "question": "Describe the role of single-qubit gates in quantum computing. Explain the operations of the Pauli-X, Pauli-Y, and Pauli-Z gates with examples..",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s180",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 8,
    "question": "Explain the concepts of quantum computing based on single qubits and multiple qubits with suitable examples.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s181",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 8,
    "question": "Briefly explain quantum circuits involving multiple-qubit gates with a supporting diagram.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s182",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 10,
    "question": "Explain the following: a) Controlled-NOT (CNOT) gate b) Quantum gates c) Advantages of quantum computing over classical computing",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s183",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 8,
    "question": "Explain the major applications of quantum computing in cryptography, medicine, optimization, and artificial intelligence.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s184",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 6,
    "question": "Describe the role of quantum computing in drug discovery and molecular simulation.",
    "btLevel": ""
  },
  {
    "id": "qb_pfi_u5_s185",
    "subjectId": "pfi",
    "unitNumber": 5,
    "marks": 6,
    "question": "Explain the applications of quantum computing in cybersecurity and cryptography.",
    "btLevel": ""
  },
  {
    "id": "qb_mc_u1_m2_1",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "If A = [[1, 2, 3], [0, 2, 5], [0, 0, 3]], find the eigenvalues of A⁻¹.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_2",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Show that A = [[cos θ, sin θ], [-sin θ, cos θ]] is an orthogonal matrix.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_3",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "For an orthogonal matrix A, prove that |A| = ±1.",
    "btLevel": "L1"
  },
  {
    "id": "qb_mc_u1_m2_4",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Write the quadratic form corresponding to the symmetric matrix A = [[-1, 0, 2], [0, 1, 2], [2, 2, 0]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_5",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the sum and product of the eigenvalues of A = [[3, 0, 0], [8, 4, 0], [6, 2, 5]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_6",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "If 3 and 15 are the two eigenvalues of A = [[8, -6, 2], [-6, 7, -4], [2, -4, 3]], then find |A|.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_7",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the constants a and b such that the matrix [[a, 4], [1, b]] has 3 and -2 as its eigenvalues.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_8",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the sum and product of the eigenvalues of the matrix A = [[3, 1, 4], [0, 2, 6], [0, 0, 5]].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_9",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Two eigenvalues of A = [[2, 2, 1], [1, 3, 1], [1, 2, 2]] are equal to 1 each; find the eigenvalues of A⁻¹.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_10",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the eigenvalues for the matrix A = [[1, -2], [-5, 4]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_11",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the eigenvalues of A³ where A = [[1, 2, 3], [0, 2, -7], [0, 0, 3]].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_12",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "The product of two eigenvalues of the matrix A = [[6, -2, 2], [-2, 3, -1], [2, -1, 3]] is 16. Find the third eigenvalue.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_13",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Two of the eigenvalues of A = [[1, 2, 2], [2, 1, 2], [2, 2, 1]] are 1 and -1. Find the third eigenvalue of A⁻¹.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_14",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "If -2, 3, 6 are the eigenvalues of a 3×3 square matrix A, find the eigenvalues of 6A⁻¹.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_15",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "One of the eigenvalues of [[7, 4, -4], [4, -5, -1], [-4, -1, -5]] is -9. Find the other two eigenvalues.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_16",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the sum and product of the eigenvalues of the matrix A = [[1, 1, 1], [1, 2, 1], [1, 2, 3]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m2_17",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "State Cayley–Hamilton theorem.",
    "btLevel": ""
  },
  {
    "id": "qb_mc_u1_m2_18",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Find the nature of the quadratic form 2x₁² − x₂².",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_19",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Write the matrix of the form 2x² + 8z² + 4xy − 10xz − 2yz.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m2_20",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 2,
    "question": "Write the matrix of the Q.F. 2x₁² + 2x₂² + 8x₃² and also find index, signature, rank and nature.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m8_1",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Find the eigenvalues and eigenvectors for the matrix A = [[2, -2, 2], [1, 1, 1], [1, 3, -1]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m8_2",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Find the eigenvalues and eigenvectors for the matrix A = [[2, 0, 1], [0, 2, 0], [1, 0, 2]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m8_3",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Find the eigenvalues and eigenvectors for the matrix A = [[6, -2, 2], [-2, 3, -1], [2, -1, 3]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m8_4",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Find the eigenvalues and eigenvectors for the matrix A = [[1, 2, 3], [0, 2, 3], [0, 0, 2]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m8_5",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Find the eigenvalues and eigenvectors for the matrix A = [[8, -6, 2], [-6, 7, -4], [2, -4, 3]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m8_6",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Verify the Cayley–Hamilton theorem for the matrix A = [[2, -1, 1], [-1, 2, -1], [1, -1, 2]].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m8_7",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Using the Cayley–Hamilton theorem, find A⁻¹ for the matrix A = [[1, 3, 7], [4, 2, 3], [1, 2, 1]].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m8_8",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Calculate A⁴ for the matrix A = [[2, -1, 1], [-1, 2, -1], [1, -1, 2]] by using Cayley–Hamilton theorem.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m16_1",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Verify the Cayley–Hamilton theorem for the matrix A = [[1, 2, 3], [2, -1, 4], [3, 1, -1]] and hence find A⁻¹ and A⁴.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m16_2",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Diagonalize the matrix A = [[2, 1, -1], [1, 1, -2], [-1, -2, 1]] by means of an orthogonal transformation.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m16_3",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Diagonalize the matrix A = [[8, -6, 2], [-6, 7, -4], [2, -4, 3]] by means of an orthogonal transformation.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m16_4",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Diagonalize the matrix A = [[6, -2, 2], [-2, 3, -1], [2, -1, 3]] by means of an orthogonal transformation.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u1_m16_5",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Reduce 8x² + 7y² + 3z² − 12xy − 8yz + 4xz to canonical form through an orthogonal transformation and hence find its nature, index and rank.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m16_6",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 16,
    "question": "Reduce 2x₁x₂ + 2x₂x₃ + 2x₁x₃ to canonical form through an orthogonal transformation. Find also the nature of the quadratic form.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u1_m8_9",
    "subjectId": "mc",
    "unitNumber": 1,
    "marks": 8,
    "question": "Find the principal direction and corresponding factors of extension (or contraction) of an elastic deformation Y = AX, given A = [[7, √6], [√6, 2]].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_1",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Evaluate lim(x→0) (sin x) / x.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_2",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Evaluate lim(x→0) log(1 + x) / x.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_3",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Evaluate lim(x→1) (x³ − 1) / (x − 1).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_4",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Find lim(x→∞) (1 + 1/x)^(3x).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_5",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Obtain the value of the limit as x → 2 for (x − 2) / (x² − x − 2).",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m2_6",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Find the limit as t approaches 10 of the expression P = 3t + 7.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_7",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Evaluate lim(x→0) (tan x) / x.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m2_8",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Find lim(x→0) e^(sin x).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_9",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Find the positive integer n so that lim(x→2) (xⁿ − 2ⁿ) / (x − 2) = 32.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_10",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Test the continuity of the function f(x) at x = 2: f(x) = 2x + 1 for x ≤ 2; f(x) = x² − 1 for x > 2.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m2_11",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Prove that the function f(x) = x / (x + 2) is continuous at x = 2 in [0, 2].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m2_12",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Find the value of dy/dx if y = log(tan eˣ).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_13",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Find d/dx (e^(3x) − x⁵ + sin 4x).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m2_14",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Write the nᵗʰ derivative of sin(ax + b).",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m2_15",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Write the nᵗʰ derivative of 1 / (ax + b).",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m2_16",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "State Leibnitz theorem.",
    "btLevel": "L1"
  },
  {
    "id": "qb_mc_u2_m2_17",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "State Rolle's theorem.",
    "btLevel": "L1"
  },
  {
    "id": "qb_mc_u2_m2_18",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "State the Mean value theorem.",
    "btLevel": "L1"
  },
  {
    "id": "qb_mc_u2_m2_19",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Identify the absolute and local extrema of f(x) = x² on [-2, 2].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m2_20",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 2,
    "question": "Identify the absolute and local extrema of f(x) = x³.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_1",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Find lim(x→1) (x² − 1) / (x − 1) if it exists.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m8_2",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Evaluate lim(x→3) (x² + 7x + 11) / (x² − 9) if it exists.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m8_3",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Test the continuity of f(x) = x²/2 when 0 ≤ x ≤ 1; 2x² − 3x + 3/2 when 1 ≤ x ≤ 2, at x = 1.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_4",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Test whether f(x) = (x² − 9)/(x − 3) for x ≠ 3, and 6 for x = 3, is continuous at x = 3.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_5",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Show that f(x) = (x² − x − 6)/(x² − 2x − 3) for x ≠ 3, and 5/3 for x = 3, is discontinuous at x = 3.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_6",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "If y = sinᵐ x, prove that sin² x (d²y/dx²) = (m² cos² x − m) y.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_7",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "If x = a(cos t + t sin t), y = a(sin t − t cos t), then find d²y/dx².",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m16_1",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 16,
    "question": "If y = a cos(log x) + b sin(log x), prove that x² yₙ₊₂ + (2n + 1)x yₙ₊₁ + (n² + 1) yₙ = 0.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m16_2",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 16,
    "question": "If y = sin(m sin⁻¹ x), prove that (1 − x²) y₂ − x y₁ + m² y = 0 and (1 − x²) yₙ₊₂ − (2n + 1)x yₙ₊₁ + (m² − n²) yₙ = 0.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m16_3",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 16,
    "question": "If y = (x + √(1 + x²))ᵐ, show that (1 + x²) yₙ₊₂ + (2n + 1)x yₙ₊₁ + (n² − m²) yₙ = 0.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m16_4",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 16,
    "question": "(i) Find the nᵗʰ derivative of x² e^(5x). (ii) Verify Rolle's theorem for f(x) = 2x³ − 5x² − 4x + 3 + c on [1/2, 3].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_8",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Verify that f(x) = x² − 4x + 3 satisfies all the conditions of Rolle's theorem on [1, 3] and hence find c such that f'(c) = 0.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_9",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Verify the Mean value theorem for f(x) = x³ − 5x² − 4x + 3 on [1/2, 3].",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u2_m8_10",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 8,
    "question": "Identify the absolute and local extremum for f(x) = 3x⁴ − 16x³ + 18x² on [-1, 4].",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u2_m16_5",
    "subjectId": "mc",
    "unitNumber": 2,
    "marks": 16,
    "question": "(i) Test the function f(x) = 3x⁴ − 4x³ − 12x² + 3 on [-2, 3] using the first derivative. (ii) Find the maxima and minima for f(x) = 2x³ − 3x² − 36x + 10.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_1",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Find du/dt when u = x² + y², x = eᵗ, y = t².",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m2_2",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If xʸ = yˣ, find dy/dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m2_3",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Find dy/dx if x² + y² = 0.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_4",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If x³ + y³ + 3axy = 0, find dy/dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_5",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "State Euler's Theorem for homogeneous functions.",
    "btLevel": "L1"
  },
  {
    "id": "qb_mc_u3_m2_6",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If u = sin⁻¹(x/y) + tan⁻¹(y/x), prove that x(∂u/∂x) + y(∂u/∂y) = 0.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m2_7",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If u = e^(x³ + y³), then prove that x(∂u/∂x) + y(∂u/∂y) = 3u log u.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m2_8",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If u = f(x/y + y/z + z/x), then prove that x(∂u/∂x) + y(∂u/∂y) + z(∂u/∂z) = 0.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m2_9",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If x = u(1 + v), y = v(1 + u), find J(x, y / u, v).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_10",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Find the Jacobian ∂(r, θ)/∂(x, y) if x = r cos θ, y = r sin θ.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m2_11",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If u = x/y, prove that x(∂u/∂x) + y(∂u/∂y) = 0.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_12",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If u = xy, v = x², then evaluate ∂(u, v)/∂(x, y).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_13",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Find ∂(x, y)/∂(u, v) if x + y = u, y = uv.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_14",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If u = x − y, v = y − z, w = z − x, find ∂(u, v, w)/∂(x, y, z).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_15",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "If u = y²/x, v = x²/y, find ∂(x, y)/∂(u, v).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_16",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Find the Taylor's series expansion of xʸ near the point (1, 1) up to the first degree terms.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_17",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Expand eˣ sin y in powers of x and y as far as the first degree.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m2_18",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "State the sufficient conditions for f(x, y) to be an extremum.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_19",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Find the stationary point value of x² + y² − 4x − 2y + 10.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m2_20",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 2,
    "question": "Find the stationary point of x² + y² + 6x + 12.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m8_1",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 8,
    "question": "If u = tan⁻¹((x³ + y³)/(x + y)), prove that x(∂u/∂x) + y(∂u/∂y) = sin 2u using Euler's theorem.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m8_2",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 8,
    "question": "If u = sin⁻¹((x + y)/(√x + √y)), then prove that x(∂u/∂x) + y(∂u/∂y) = (1/2) tan u.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m8_3",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 8,
    "question": "If z = f(x, y) and u = lx + my, v = ly − mx, show that ∂²z/∂x² + ∂²z/∂y² = (l² + m²)(∂²z/∂u² + ∂²z/∂v²).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m8_4",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Find the Taylor's series expansion of eˣ sin y near the point (-1, π/4) up to the second degree terms.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m8_5",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 8,
    "question": "Find Taylor's series expansion of eˣ cos y in powers of x and y up to the second degree.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m16_1",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 16,
    "question": "Examine f(x, y) = x³ + y³ − 12x − 3y + 20 for its extreme values.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m16_2",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 16,
    "question": "Examine f(x, y) = x³ y² (12 − x − y) for its extreme values.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m16_3",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 16,
    "question": "Examine f(x, y) = x³ + y³ − 3x − 12y + 20 for its extreme values.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u3_m16_4",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 16,
    "question": "Find the maximum and minimum value of x² + y² + z² subject to the condition x + y + z = 3a.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m16_5",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 16,
    "question": "A rectangular box open at the top is to have a volume of 32 cubic meters. Find the dimensions of the box requiring the least material for its construction.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m16_6",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 16,
    "question": "Find the dimensions of a rectangular box, without top, of maximum capacity and surface area 108 square meters.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m16_7",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 16,
    "question": "The temperature at any point (x, y, z) in space is given by T = 400 xyz². Find the maximum temperature on the surface of the unit sphere x² + y² + z² = 1.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u3_m8_6",
    "subjectId": "mc",
    "unitNumber": 3,
    "marks": 8,
    "question": "If y₁ = x₂x₃/x₁, y₂ = x₁x₃/x₂, y₃ = x₁x₂/x₃, show that ∂(y₁, y₂, y₃)/∂(x₁, x₂, x₃) = 4. (OR) Find the Jacobian of u, v, w w.r.t. x, y, z if u = yz/x, v = xz/y, w = xy/z.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_1",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(-π/2 to π/2) sin³ x dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m2_2",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(-2 to 2) (2x³ + 5x) dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m2_3",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ sin 7x cos 2x dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m2_4",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(0 to π/2) cos⁹ x dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_5",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(0 to ∞) e⁻³ˣ sin 2x dx.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m2_6",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ (12t⁷ + t² − t + 3) dt.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_7",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ x e^(x²) dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m2_8",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(2 to 3) 1 / (2x + 1) dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_9",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ 1 / (1 + e⁻ˣ) dx.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m2_10",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ (log x) / x dx.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m2_11",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(0 to 1) x eˣ dx.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m2_12",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ x sin x dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_13",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Write the reduction formula for xⁿ e^(ax).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_14",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(0 to π/2) sin⁷ x dx.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m2_15",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(0 to π/2) sin⁷ x cos⁵ x dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_16",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Write Bernoulli's formula.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m2_17",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ x cos 4x dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m2_18",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫(0 to π/2) log(tan x) dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m2_19",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "Evaluate ∫ (1 + x²)³ dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m2_20",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 2,
    "question": "State any two properties of definite integrals.",
    "btLevel": "L1"
  },
  {
    "id": "qb_mc_u4_m16_1",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 16,
    "question": "Derive the reduction formula for ∫ cosⁿ x dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m16_2",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 16,
    "question": "Derive the reduction formula for ∫ sinⁿ x dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u4_m16_3",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 16,
    "question": "Derive the reduction formula for ∫(0 to π/2) sinᵐ x cosⁿ x dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m16_4",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 16,
    "question": "Find the reduction formula for ∫(0 to π/2) cosⁿ x dx.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m16_5",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 16,
    "question": "Find the reduction formula for ∫(0 to π/2) sinⁿ x dx.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m8_1",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫(0 to π/2) sin x / (sin x + cos x) dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_2",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫(0 to π/2) √(sin x) / (√(sin x) + √(cos x)) dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_3",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫(0 to 1) x (1 − x)¹⁰ dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_4",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫ (3x + 2) / (3x² + 4x + 7)³ dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_5",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫ sec x / (sec x + tan x)ⁿ dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_6",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫ x² sin 2x dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_7",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫(0 to π/4) sin 2x cos x dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_8",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫ x log x dx using integration by parts.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u4_m8_9",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫ x² e⁻²ˣ dx using Bernoulli's formula.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u4_m8_10",
    "subjectId": "mc",
    "unitNumber": 4,
    "marks": 8,
    "question": "Evaluate ∫ x² sin x dx using Bernoulli's formula.",
    "btLevel": "L4"
  },
  {
    "id": "qb_mc_u5_m2_1",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to a) ∫(0 to √(ay)) xy dx dy.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m2_2",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to π) ∫(0 to a) r dr dθ.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_3",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(-π/2 to π/2) ∫(0 to 2 cos θ) r² dr dθ.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_4",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to 2) ∫(1 to 3) ∫(1 to 2) xy² z dz dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_5",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to π/2) ∫(0 to sin θ) r dr dθ.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_6",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to 1) ∫(0 to 2) (x + y) dy dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m2_7",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to 2) ∫(0 to 3) (x² + y²) dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_8",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to 1) ∫(0 to 1−x) y dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_9",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to 1) ∫(0 to 2) ∫(0 to 3) xyz dz dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_10",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Find the value of ∫(0 to ∞) ∫(0 to y) (e⁻ʸ / y) dx dy.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_11",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Change the order of integration in ∫(0 to 1) ∫(x to 1) dx dy.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_12",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Change the order of integration in ∫(0 to 2) ∫(0 to x) f(x, y) dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_13",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to π) ∫(0 to π/2) ∫(0 to 1) r² dr dθ dφ.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_14",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Find the area of a circle of radius 'a' by double integration in polar coordinates.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_15",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Sketch roughly the region of integration for ∫(0 to a) ∫(0 to √(a² − x²)) dx dy.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m2_16",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to a) ∫(0 to b) ∫(0 to c) xyz dz dy dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m2_17",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to a) ∫(0 to b) ∫(0 to c) e^(x+y+z) dz dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m2_18",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(1 to a) ∫(2 to b) 1 / (xy) dy dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m2_19",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Sketch roughly the region of integration for ∫(0 to 1) ∫(0 to x) f(x, y) dy dx.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m2_20",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 2,
    "question": "Evaluate ∫(0 to 1) ∫(0 to x) ∫(0 to x+y) dz dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m8_1",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 8,
    "question": "Find the area between the curves r = 2 cos θ and r = 4 cos θ.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m16_1",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Find the area between the curves y² = 4ax and x² = 4ay using double integration.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m8_2",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 8,
    "question": "Find the area of a circle of radius \"a\" by double integration in polar coordinates.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m8_3",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 8,
    "question": "Find the area of the cardioid r = a(1 + cos θ).",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m8_4",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 8,
    "question": "Change the order of integration and evaluate ∫(0 to ∞) ∫(x to ∞) (e⁻ʸ / y) dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m16_2",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Change the order of integration and evaluate ∫(0 to 1) ∫(y to 2−y) xy dx dy.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m16_3",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Change the order of integration and evaluate ∫(0 to 1) ∫(x² to 2−x) xy dx dy.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m16_4",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Change the order of integration and evaluate ∫(0 to 4a) ∫(x²/4a to 2√(ax)) xy dy dx.",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m16_5",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Find the volume of the ellipsoid x²/a² + y²/b² + z²/c² = 1 which lies in the first octant.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m16_6",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Find by triple integration, the volume of the sphere x² + y² + z² = a².",
    "btLevel": "L3"
  },
  {
    "id": "qb_mc_u5_m16_7",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Find the volume of the tetrahedron bounded by the planes x = 0, x = a, y = 0, y = b, z = 0, z = c and x/a + y/b + z/c = 1.",
    "btLevel": "L2"
  },
  {
    "id": "qb_mc_u5_m16_8",
    "subjectId": "mc",
    "unitNumber": 5,
    "marks": 16,
    "question": "Evaluate ∭_V (x + y + z) dx dy dz where V is the volume of the rectangular parallelepiped bounded by x = 0, x = a, y = 0, y = b, z = 0, z = c.",
    "btLevel": "L3"
  }
];

export function createDefaultQuestionBank(): QuestionBankItem[] {
  return QUESTION_BANK_SEED.map((entry) => ({
    ...entry,
    isCompleted: false,
    notes: '',
    createdAtEpochMillis: DEFAULT_SEED_TS,
    updatedAtEpochMillis: DEFAULT_SEED_TS,
  }));
}
