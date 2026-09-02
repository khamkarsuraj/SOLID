# Interface Segregation Principle (ISP)

A piece of code should not be forced to depend on operations, types or packages it never uses. This bites at source level, where an import of a wide class means every change to that class forces a rebuild, retest and redeploy, and every test double has to fake methods nobody calls. It bites again at architecture level, where pulling in a library that is wired to a framework or database makes your code inherit that framework or database, including its failures, even when you only wanted one small feature.
