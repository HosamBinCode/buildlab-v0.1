export type ChallengeContent = {
    tagline: string;
    overview: string;
    finalProduct: string;
    learningOutcomes: string[];
    prerequisites: string[];
    faqs: {
        question: string;
        answer: string;
    }[];
};

export const challengeContent: Record<string, ChallengeContent> = {
    "tcp-server-cpp": {
        tagline:
            "Understand network communication by building a TCP server from scratch.",
        overview:
            "A TCP server listens for incoming connections, accepts clients, and exchanges data over a network. In this project, you will build a small server in C++ while exploring the operating system interfaces that make network communication possible.",
        finalProduct:
            "A working TCP server that can bind to a local port, accept a client connection, and receive data from that client.",
        learningOutcomes: [
            "Understand the client-server communication model.",
            "Learn how TCP connections work.",
            "Create and configure sockets.",
            "Bind a socket to a local address and port.",
            "Listen for and accept incoming connections.",
            "Receive data through a socket.",
            "Understand how applications interact with operating system networking APIs.",
        ],
        prerequisites: [
            "Basic C++ syntax, functions, and variables.",
            "Basic understanding of pointers and memory.",
            "Familiarity with compiling and running C++ programs.",
            "Basic command-line usage on Linux.",
        ],
        faqs: [
            {
                question: "Do I need networking experience?",
                answer: "No advanced networking experience is required. The challenge introduces the relevant concepts as you build the server.",
            },
            {
                question: "Which programming language will I use?",
                answer: "This version of the challenge is designed for C++.",
            },
            {
                question: "Will I build a production-ready server?",
                answer: "No. The goal is to understand the fundamental building blocks of a TCP server through a small implementation.",
            },
            {
                question: "Where do I write and run my code?",
                answer: "You write and compile your solution locally on your own computer, then submit it through BuildLab.",
            },
        ],
    },

    "shell-cpp": {
        tagline:
            "Explore processes, commands, and the foundations of a Unix-like shell.",
        overview:
            "A command-line shell is the interface between a user and the operating system. It reads commands, interprets them, and starts programs. In this project, you will explore how a shell works by implementing a simplified version in C++.",
        finalProduct:
            "A minimal command-line shell capable of reading user input and handling a basic set of commands.",
        learningOutcomes: [
            "Understand the role of a command-line shell.",
            "Read and process user input.",
            "Understand processes and program execution.",
            "Explore system calls used to start programs.",
            "Learn how a shell interprets commands.",
            "Understand the relationship between a shell and the operating system.",
        ],
        prerequisites: [
            "Basic C++ syntax and functions.",
            "Basic understanding of strings and input/output.",
            "Familiarity with compiling and running C++ programs.",
            "Basic Linux terminal usage.",
        ],
        faqs: [
            {
                question: "Is this a complete Bash replacement?",
                answer: "No. You will build a simplified shell to understand its core concepts, not a full-featured replacement for Bash.",
            },
            {
                question: "Do I need to know Linux internals?",
                answer: "No. The project introduces the operating system concepts needed along the way.",
            },
            {
                question: "Which language is used?",
                answer: "This version uses C++.",
            },
        ],
    },

    "interpreter-cpp": {
        tagline:
            "Discover how programming languages turn source code into behavior.",
        overview:
            "An interpreter reads source code, understands its structure, and executes the instructions. In this project, you will explore the foundations of language implementation by building a small interpreter in C++.",
        finalProduct:
            "A minimal interpreter that can process a small set of language expressions and execute supported operations.",
        learningOutcomes: [
            "Understand the basic architecture of an interpreter.",
            "Learn how source code is processed.",
            "Explore tokens and lexical analysis.",
            "Understand how expressions are represented.",
            "Learn the basics of parsing.",
            "Explore how an interpreter evaluates expressions.",
        ],
        prerequisites: [
            "Basic C++ syntax and functions.",
            "Familiarity with strings, arrays, and data structures.",
            "Basic understanding of conditional statements and loops.",
            "Experience compiling and running C++ programs.",
        ],
        faqs: [
            {
                question: "Is this a complete programming language?",
                answer: "No. The goal is to implement a small interpreter that demonstrates the fundamental concepts behind language execution.",
            },
            {
                question: "Do I need compiler design experience?",
                answer: "No. The project introduces the essential concepts progressively.",
            },
            {
                question: "Which language will I use to build the interpreter?",
                answer: "The implementation language for this challenge is C++.",
            },
        ],
    },
};
