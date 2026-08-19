# Open-Closed Principle (OCP)

A module lets you add behaviour by writing new code next to it, not by editing code that already works. Getting there takes two moves: separate the things that change for different reasons (SRP), then point every source dependency toward the code you most want to keep stable (DIP), so higher-level policy never depends on lower-level detail. The two rules here cover the module level: how a new variant gets added, and how callers reach a module from outside.
