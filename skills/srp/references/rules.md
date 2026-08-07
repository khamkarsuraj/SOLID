# Single Responsibility Principle (SRP)

A module, meaning a source file or a class with the functions and data it owns, answers to exactly one actor: one team or business role that asks for changes to it. SRP is not "a class does one thing". It is "only one group of people can make this class change", because when two groups share a module, one group's change silently breaks the other's behaviour and their edits collide in the same file.

The test: for each public method, ask "who would file the ticket to change this?" If the answers differ, the methods belong in different modules.
