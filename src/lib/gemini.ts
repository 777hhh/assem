export interface CompileResult {
  asm: string;
  stdout: string;
  stderr: string;
  exitCode: number;
}

export async function convertToAssembly(
  sourceCode: string,
  sourceLang: string,
  targetArch: string
): Promise<CompileResult> {
  if (!sourceCode.trim()) return { asm: "", stdout: "", stderr: "", exitCode: 0 };

  // Mapping of language + arch to Godbolt compiler IDs
  const getCompilerId = (lang: string, arch: string) => {
    if (lang === "c" || lang === "cpp") {
      if (arch === "riscv") return "rv64gc-gcc-14.1.0";
      if (arch === "arm64") return "aarch64-gcc-14.1.0";
      if (arch === "mips") return "mips-gcc-5.4.0";
      return "g142"; // Default x86_64
    }
    
    if (lang === "rust") return "r1810";
    if (lang === "go") return "go1231";
    if (lang === "swift") return "swift60";
    if (lang === "java") return "java21";
    if (lang === "python") return "python312";
    
    return "g142";
  };

  const compilerId = getCompilerId(sourceLang, targetArch);

  try {
    const response = await fetch(`https://godbolt.org/api/compiler/${compilerId}/compile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        source: sourceCode,
        options: {
          userArguments: "-O1",
          filters: {
            binary: false,
            commentOnly: true,
            demangle: true,
            directives: true,
            execute: true, // Enable execution
            intel: true,
            labels: true,
            libraryCode: false,
            trim: true
          }
        }
      })
    });

    const data = await response.json();
    
    const asm = data.asm ? data.asm.map((line: any) => line.text).join("\n") : "";
    const stdout = data.stdout ? data.stdout.map((line: any) => line.text).join("\n") : "";
    const stderr = data.stderr ? data.stderr.map((line: any) => line.text).join("\n") : "";
    const exitCode = data.code || 0;

    return { asm, stdout, stderr, exitCode };
  } catch (error) {
    console.error("Godbolt Error:", error);
    return { 
      asm: `; Error: ${error instanceof Error ? error.message : String(error)}`,
      stdout: "",
      stderr: String(error),
      exitCode: 1
    };
  }
}
