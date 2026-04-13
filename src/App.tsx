/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Cpu, 
  Code2, 
  ArrowRightLeft, 
  Download, 
  Github, 
  Copy, 
  Check, 
  Terminal,
  Settings2,
  Play,
  Loader2,
  Info,
  Zap,
  Layers,
  Share2,
  Book,
  FileText,
  Globe,
  BookOpen,
  Eye,
  ExternalLink,
  Wrench,
  Search,
  Binary,
  Cpu as CpuIcon,
  Activity,
  Hash,
  ArrowRight,
  X,
  RefreshCw,
  Menu,
  Maximize2,
  Minimize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { convertToAssembly, convertToAssemblyWithGemini, convertToHighLevelWithGemini, type CompileResult } from "./lib/gemini";
import { cn } from "@/lib/utils";

const SOURCE_LANGUAGES = [
  { id: "c", name: "C", color: "text-blue-400" },
  { id: "cpp", name: "C++", color: "text-blue-500" },
  { id: "rust", name: "Rust", color: "text-orange-500" },
  { id: "python", name: "Python", color: "text-yellow-400" },
  { id: "go", name: "Go", color: "text-cyan-400" },
  { id: "swift", name: "Swift", color: "text-orange-400" },
  { id: "java", name: "Java", color: "text-red-400" },
];

const TARGET_ARCHITECTURES = [
  { id: "x86", name: "x86 (32-bit Intel)" },
  { id: "x86_64", name: "x86-64 (64-bit Intel)" },
  { id: "arm", name: "ARMv7 (32-bit Mobile)" },
  { id: "arm64", name: "ARMv8 (64-bit Mobile)" },
  { id: "riscv32", name: "RISC-V (32-bit)" },
  { id: "riscv64", name: "RISC-V (64-bit)" },
  { id: "mips32", name: "MIPS32 (Educational)" },
  { id: "mips64", name: "MIPS64 (Advanced)" },
  { id: "6502", name: "MOS 6502 (8-bit Retro)" },
  { id: "wasm", name: "WebAssembly (WAT)" },
];

const ARCH_RESOURCES: Record<string, any[]> = {
  x86: [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra x86 Datapath", type: "TOOL", description: "Interactive 32-bit hardware diagram", icon: CpuIcon },
    { id: "debugger", title: "x86 Debugger", type: "SIM", description: "Step-through x86 execution & registers", icon: Play },
    { id: "datapath", title: "x86 Datapath", type: "TOOL", description: "ALU, Control Signals & Data Flow", icon: Activity },
    { id: "stack", title: "Stack Visualizer", type: "TOOL", description: "Real-time stack frame visualization", icon: Layers },
    { id: "decoder", title: "x86 Decoder", type: "TOOL", description: "Decode Hex to x86 instructions", icon: Binary },
    { id: "reference", title: "x86 Green Card", type: "REF", description: "32-bit instruction reference", icon: FileText },
    { id: "manual", title: "IA-32 Architecture", type: "DOC", description: "Intel 32-bit programming guide", icon: Book },
    { id: "abi", title: "x86 ABI Spec", type: "DOC", description: "Calling conventions and stack layout", icon: BookOpen },
  ],
  x86_64: [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra x64 Datapath", type: "TOOL", description: "64-bit hardware architecture view", icon: CpuIcon },
    { id: "debugger", title: "x64 Debugger", type: "SIM", description: "64-bit register & memory simulation", icon: Play },
    { id: "datapath", title: "x64 Datapath", type: "TOOL", description: "ALU & Control Signal analysis", icon: Activity },
    { id: "pipeline", title: "Pipeline Sim", type: "SIM", description: "Visual 5-stage pipeline execution", icon: Activity },
    { id: "decoder", title: "x64 Decoder", type: "TOOL", description: "Decode Hex to x64 instructions", icon: Binary },
    { id: "reference", title: "x64 Green Card", type: "REF", description: "64-bit instruction reference", icon: FileText },
    { id: "manual", title: "Intel 64 Manual", type: "DOC", description: "Complete x86-64 instruction set", icon: Book },
    { id: "optimization", title: "Optimization Guide", type: "DOC", description: "Intel 64 performance tuning", icon: Activity },
  ],
  arm: [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra ARM Datapath", type: "TOOL", description: "ARMv7 hardware visualization", icon: CpuIcon },
    { id: "debugger", title: "ARMv7 Debugger", type: "SIM", description: "32-bit ARM register simulation", icon: Play },
    { id: "datapath", title: "ARM Datapath", type: "TOOL", description: "ALU & Register flow analysis", icon: Activity },
    { id: "cache", title: "Cache Simulator", type: "SIM", description: "L1/L2 Cache hit/miss visualizer", icon: CpuIcon },
    { id: "reference", title: "ARMv7 Ref Card", type: "REF", description: "Instruction set summary", icon: FileText },
    { id: "manual", title: "ARMv7-A Manual", type: "DOC", description: "Technical reference manual", icon: Book },
  ],
  arm64: [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra ARM64 Datapath", type: "TOOL", description: "A64 hardware architecture", icon: CpuIcon },
    { id: "debugger", title: "AArch64 Debugger", type: "SIM", description: "64-bit ARM register simulation", icon: Play },
    { id: "datapath", title: "A64 Datapath", type: "TOOL", description: "Control signal visualization", icon: Activity },
    { id: "pipeline", title: "A64 Pipeline", type: "SIM", description: "ARMv8 pipeline visualization", icon: Activity },
    { id: "reference", title: "ARM64 Ref Card", type: "REF", description: "A64 instruction set summary", icon: FileText },
    { id: "manual", title: "ARMv8-A Manual", type: "DOC", description: "Technical reference manual", icon: Book },
  ],
  riscv32: [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra RISC-V Datapath", type: "TOOL", description: "High-fidelity interactive hardware diagram", icon: CpuIcon },
    { id: "debugger", title: "RV32I Debugger", type: "SIM", description: "32-bit RISC-V register simulation", icon: Play },
    { id: "datapath", title: "RV32 Datapath", type: "TOOL", description: "ALU & Control Signal flow", icon: Activity },
    { id: "stack", title: "RV32 Stack", type: "TOOL", description: "Stack frame and SP tracking", icon: Layers },
    { id: "reference", title: "RV32I Green Card", type: "REF", description: "Instruction set reference", icon: FileText },
    { id: "manual", title: "RISC-V Spec", type: "DOC", description: "Unprivileged ISA manual", icon: Book },
  ],
  riscv64: [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra RISC-V Datapath", type: "TOOL", description: "High-fidelity interactive hardware diagram", icon: CpuIcon },
    { id: "debugger", title: "RV64I Debugger", type: "SIM", description: "64-bit RISC-V register simulation", icon: Play },
    { id: "datapath", title: "RV64 Datapath", type: "TOOL", description: "ALU & Control Signal flow", icon: Activity },
    { id: "pipeline", title: "RV64 Pipeline", type: "SIM", description: "RISC-V 5-stage pipeline view", icon: Activity },
    { id: "reference", title: "RV64I Green Card", type: "REF", description: "Instruction set reference", icon: FileText },
    { id: "manual", title: "RISC-V Spec", type: "DOC", description: "Unprivileged ISA manual", icon: Book },
  ],
  mips32: [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra MIPS Datapath", type: "TOOL", description: "Classic MIPS hardware diagram", icon: CpuIcon },
    { id: "debugger", title: "MIPS32 Simulator", type: "SIM", description: "MARS-style register & memory view", icon: Play },
    { id: "datapath", title: "MIPS Datapath", type: "TOOL", description: "ALU, Control Signals & Data Flow", icon: Activity },
    { id: "pipeline", title: "MIPS Pipeline", type: "SIM", description: "Classic 5-stage MIPS pipeline", icon: Activity },
    { id: "decoder", title: "MIPS Decoder", type: "TOOL", description: "Decode MIPS machine code", icon: Binary },
    { id: "reference", title: "MIPS Green Card", type: "REF", description: "MIPS32 instruction set", icon: FileText },
    { id: "manual", title: "MIPS32 Manual", type: "DOC", description: "Architecture for programmers", icon: Book },
  ],
  "6502": [
    { id: "local-run", title: "Local Runner", type: "RUN", description: "In-browser high-level code execution", icon: Terminal },
    { id: "ultra_datapath", title: "Ultra 6502 Datapath", type: "TOOL", description: "8-bit retro hardware view", icon: CpuIcon },
    { id: "debugger", title: "6502 Simulator", type: "SIM", description: "8-bit retro CPU simulation", icon: Play },
    { id: "cache", title: "Zero Page View", type: "TOOL", description: "Fast memory (Zero Page) visualizer", icon: Hash },
    { id: "reference", title: "6502 Opcode Map", type: "REF", description: "Opcode and cycle reference", icon: FileText },
    { id: "manual", title: "6502 Guide", type: "DOC", description: "Programming the 6502", icon: Book },
  ]
};

// --- Integrated Tools Components ---

const UltraDatapath = ({ arch }: { arch: string }) => {
  const [instruction, setInstruction] = useState("");
  const [activeSignals, setActiveSignals] = useState<Record<string, any>>({});
  const [selectedInfo, setSelectedInfo] = useState<string | null>(null);
  const [regs, setRegs] = useState<Record<string, string>>({});
  const [mem, setMem] = useState<Record<string, string>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Initialize hardware state
  useEffect(() => {
    const initialRegs: Record<string, string> = {};
    for (let i = 0; i < 32; i++) initialRegs[`x${i}`] = "0x00000000";
    setRegs(initialRegs);
  }, [arch]);

  const analyze = () => {
    const parts = instruction.split(/[\s,()]+/).filter(Boolean);
    const op = parts[0]?.toUpperCase() || "";
    
    // Basic decoding logic (simplified for visualization)
    const s: Record<string, any> = {
      pc: "0x00400000",
      pc_next: "0x00400004",
      inst: "0x00000000",
      rs1_val: "0x00000000",
      rs2_val: "0x00000000",
      imm_val: "0x00000000",
      alu_out: "0x00000000",
      mem_out: "0x00000000",
      signals: {
        RegWrite: false, ALUSrc: false, MemRead: false, MemWrite: false,
        Branch: false, Jump: false, MemToReg: false, ALUOp: "00"
      }
    };

    if (["ADD", "SUB", "AND", "OR", "XOR", "SLT"].includes(op)) {
      s.signals.RegWrite = true;
      s.signals.ALUOp = "10";
      s.rs1_path = true; s.rs2_path = true; s.rd_path = true; s.alu_in1 = true; s.alu_in2_reg = true; s.alu_out = true;
      s.rs1_val = "0x0000000A"; s.rs2_val = "0x00000005"; s.alu_out = "0x0000000F";
    } else if (op.includes("I") && !op.startsWith("B")) {
      s.signals.RegWrite = true; s.signals.ALUSrc = true;
      s.rs1_path = true; s.imm_path = true; s.rd_path = true; s.alu_in1 = true; s.alu_in2_imm = true; s.alu_out = true;
      s.imm_val = "0x00000010"; s.alu_out = "0x0000001A";
    } else if (op === "LW" || op === "LDR") {
      s.signals.RegWrite = true; s.signals.ALUSrc = true; s.signals.MemRead = true; s.signals.MemToReg = true;
      s.rs1_path = true; s.imm_path = true; s.rd_path = true; s.alu_in1 = true; s.alu_in2_imm = true; s.alu_out = true; s.mem_access = true;
      s.imm_val = "0x00000008"; s.alu_out = "0x10000008"; s.mem_out = "0xDEADBEEF";
    } else if (op === "SW" || op === "STR") {
      s.signals.ALUSrc = true; s.signals.MemWrite = true;
      s.rs1_path = true; s.rs2_path = true; s.imm_path = true; s.alu_in1 = true; s.alu_in2_imm = true; s.alu_out = true; s.mem_access = true;
      s.imm_val = "0x0000000C"; s.alu_out = "0x1000000C";
    } else if (op.startsWith("B") || op === "JMP") {
      s.signals.Branch = true; s.imm_path = true;
      s.rs1_path = true; s.rs2_path = true;
      s.imm_val = "0x00000040"; s.pc_next = "0x00400040";
    }

    setActiveSignals(s);
  };

const Wire = React.memo(({ d, active, color = "#00ff9d", label, id, value }: { d: string, active: boolean, color?: string, label?: string, id: string, value?: string }) => (
    <g className="group">
      <defs>
        <path id={`path-${id}`} d={d} />
      </defs>
      <motion.path
        d={d}
        fill="none"
        stroke={active ? color : "#1a1a1a"}
        strokeWidth={active ? 3 : 1.5}
        initial={false}
        animate={{ 
          stroke: active ? color : "#1a1a1a",
          strokeWidth: active ? 3 : 1.5,
          filter: active ? `drop-shadow(0 0 8px ${color})` : "none"
        }}
        transition={{ duration: 0.3 }}
      />
      {label && (
        <text className={cn("text-[6px] font-mono fill-zinc-700 transition-colors group-hover:fill-zinc-400", active && "fill-zinc-400 font-bold")}>
          <textPath href={`#path-${id}`} startOffset="20%" dominantBaseline="middle">{label}</textPath>
        </text>
      )}
      {active && value && (
        <g>
          <rect x="0" y="0" width="50" height="12" rx="2" className="fill-black/80 stroke-brand-primary/30 stroke-[0.5]" transform={`translate(${d.split(' ')[1]}, ${d.split(' ')[2]})`} />
          <text x="25" y="8" textAnchor="middle" className="fill-brand-primary text-[6px] font-mono font-bold" transform={`translate(${d.split(' ')[1]}, ${d.split(' ')[2]})`}>
            {value}
          </text>
        </g>
      )}
    </g>
));

const Box = React.memo(({ x, y, w, h, label, info, type = "comp", active = false, onClick }: { x: number, y: number, w: number, h: number, label: string, info: string, type?: "comp" | "mux" | "adder" | "ctrl", active?: boolean, onClick: (info: string) => void }) => (
    <motion.g 
      className="cursor-pointer"
      onClick={() => onClick(info)}
      whileHover={{ scale: 1.02 }}
    >
      <rect 
        x={x} y={y} width={w} height={h} rx={type === "mux" ? h/2 : 4} 
        className={cn(
          "stroke-2 transition-all duration-500",
          type === "comp" ? "fill-zinc-900 stroke-zinc-700" : 
          type === "mux" ? "fill-zinc-950 stroke-zinc-800" : 
          type === "ctrl" ? "fill-zinc-900 stroke-orange-900/50" : "fill-zinc-900 stroke-zinc-800",
          active && "stroke-brand-primary shadow-[0_0_20px_rgba(0,255,157,0.2)]"
        )} 
      />
      <text x={x + w/2} y={y + h/2} textAnchor="middle" dominantBaseline="middle" className={cn("text-[9px] font-black uppercase tracking-tighter transition-colors", active ? "fill-brand-primary" : "fill-zinc-500")}>
        {label.split("\n").map((line, i) => <tspan key={i} x={x+w/2} dy={i ? "1.2em" : 0}>{line}</tspan>)}
      </text>
    </motion.g>
));

  return (
    <div className="flex h-full bg-black/80 overflow-hidden relative">
      {/* Left Sidebar: Registers & Memory */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-72 border-r border-white/5 flex flex-col glass-panel absolute md:relative z-30 h-full"
          >
            <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
              <h3 className="text-[10px] font-black text-brand-primary uppercase tracking-widest">Hardware State</h3>
              <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(false)} className="md:hidden h-6 w-6">
                <X className="w-3 h-3" />
              </Button>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-6">
                <section>
                  <h4 className="text-[8px] font-bold text-zinc-500 uppercase mb-3 tracking-widest flex items-center gap-2">
                    <CpuIcon className="w-3 h-3" /> Registers
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(regs).slice(0, 16).map(([name, val]) => (
                      <div key={name} className="bg-black/40 border border-white/5 p-2 rounded flex flex-col">
                        <span className="text-[7px] text-zinc-600 font-mono uppercase">{name}</span>
                        <span className="text-[9px] text-zinc-300 font-mono truncate">{val}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section>
                  <h4 className="text-[8px] font-bold text-zinc-500 uppercase mb-3 tracking-widest flex items-center gap-2">
                    <Layers className="w-3 h-3" /> Data Memory
                  </h4>
                  <div className="space-y-1">
                    {["0x10000000", "0x10000004", "0x10000008"].map(addr => (
                      <div key={addr} className="bg-black/40 border border-white/5 p-2 rounded flex justify-between items-center">
                        <span className="text-[8px] text-zinc-600 font-mono">{addr}</span>
                        <span className="text-[9px] text-zinc-300 font-mono">0x00000000</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Simulation Area */}
      <div className="flex-1 flex flex-col relative min-w-0">
        <div className="p-6 border-b border-white/5 flex gap-4 items-end glass-panel z-10">
          {!isSidebarOpen && (
            <Button variant="outline" size="icon" onClick={() => setIsSidebarOpen(true)} className="h-10 w-10 border-white/10 bg-white/5">
              <Menu className="w-4 h-4 text-brand-primary" />
            </Button>
          )}
          <div className="flex-1 space-y-2">
            <label className="text-[10px] font-black text-brand-primary uppercase tracking-[0.3em]">Live Hardware Pipeline Simulator</label>
            <div className="relative">
              <input 
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder={`Enter ${arch} instruction (e.g. ADD x1, x2, x3)`}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-4 text-sm font-mono text-white outline-none focus:border-brand-primary transition-all shadow-2xl pr-32"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2">
                <Button onClick={analyze} size="sm" className="bg-brand-primary text-black hover:bg-brand-primary/90 font-black text-[10px] h-10 px-4 rounded-lg">
                  STEP
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 relative overflow-auto p-12 custom-scrollbar bg-[radial-gradient(circle_at_center,rgba(0,255,157,0.02)_0%,transparent_70%)] touch-pan-x touch-pan-y">
          <div className="min-w-[1500px] min-h-[1000px] relative">
            <svg width="1500" height="1000" viewBox="0 0 1500 1000" className="absolute inset-0 pointer-events-auto">
              {/* PC Logic */}
              <Wire id="pc_in" d="M 20 450 H 100" active={true} value={activeSignals.pc} label="PC_IN" />
              <Wire id="pc_to_im" d="M 180 450 H 250" active={true} value={activeSignals.pc} label="PC_OUT" />
              <Wire id="pc_to_adder" d="M 200 450 V 100 H 1200 V 400" active={true} color="#3b82f6" label="PC_PLUS_4" />
              
              {/* Branch Target Logic */}
              <Wire id="imm_to_branch" d="M 600 650 H 1100 V 150 H 1150" active={activeSignals.signals?.Branch} value={activeSignals.imm_val} label="BRANCH_OFFSET" />
              <Wire id="pc_to_branch" d="M 200 100 V 50 H 1150" active={activeSignals.signals?.Branch} color="#3b82f6" label="PC_FOR_BRANCH" />
              <Wire id="branch_target" d="M 1250 100 H 1300 V 400" active={activeSignals.signals?.Branch} value={activeSignals.pc_next} label="BRANCH_TARGET" />

              {/* Instruction Fetch */}
              <Wire id="im_out" d="M 350 450 H 450" active={true} value={activeSignals.inst} label="INSTRUCTION" />
              
              {/* Decode Stage */}
              <Wire id="op_bus" d="M 400 450 V 250 H 500" active={true} color="#ff4e00" label="OPCODE" />
              <Wire id="rs1_bus" d="M 420 450 V 380 H 500" active={activeSignals.rs1_path} label="RS1" />
              <Wire id="rs2_bus" d="M 440 450 V 420 H 500" active={activeSignals.rs2_path} label="RS2" />
              <Wire id="imm_bus" d="M 460 450 V 650 H 500" active={activeSignals.imm_path} label="IMM" />

              {/* Control Signals */}
              <Wire id="sig_regwrite" d="M 600 220 H 1300 V 480" active={activeSignals.signals?.RegWrite} color="#ff4e00" label="RegWrite" />
              <Wire id="sig_alusrc" d="M 600 240 H 850 V 430" active={activeSignals.signals?.ALUSrc} color="#ff4e00" label="ALUSrc" />
              <Wire id="sig_memread" d="M 600 260 H 1050 V 430" active={activeSignals.signals?.MemRead} color="#ff4e00" label="MemRead" />
              <Wire id="sig_memwrite" d="M 600 280 H 1100 V 430" active={activeSignals.signals?.MemWrite} color="#ff4e00" label="MemWrite" />

              {/* Execute Stage */}
              <Wire id="rf_out1" d="M 600 400 H 800" active={activeSignals.alu_in1} value={activeSignals.rs1_val} label="READ_DATA_1" />
              <Wire id="rf_out2" d="M 600 440 H 750 V 410 H 800" active={activeSignals.alu_in2_reg} value={activeSignals.rs2_val} label="READ_DATA_2" />
              <Wire id="imm_to_alu" d="M 600 650 H 750 V 440 H 800" active={activeSignals.alu_in2_imm} value={activeSignals.imm_val} label="IMM_EXT" />
              
              <Wire id="alu_res" d="M 900 425 H 1000" active={activeSignals.alu_out} value={activeSignals.alu_out} label="ALU_RESULT" />
              <Wire id="mem_data" d="M 1100 425 H 1200" active={activeSignals.mem_access} value={activeSignals.mem_out} label="MEM_DATA" />
              <Wire id="wb_path" d="M 1250 425 H 1350 V 900 H 420 V 480 H 500" active={activeSignals.mem_to_reg} label="WRITEBACK" />

              {/* Hardware Blocks */}
              <Box x={100} y={410} w={80} h={80} label="PC" info="Program Counter: Holds the address of the current instruction." active={true} onClick={setSelectedInfo} />
              <Box x={250} y={380} w={100} h={140} label="INST\nMEM" info="Instruction Memory: Fetches 32-bit machine code." active={true} onClick={setSelectedInfo} />
              <Box x={500} y={200} w={100} h={150} type="ctrl" label="CONTROL\nUNIT" info="Generates control signals based on opcode." active={true} onClick={setSelectedInfo} />
              <Box x={500} y={360} w={100} h={180} label="REGISTER\nFILE" info="32 General purpose registers." active={activeSignals.rs1_path || activeSignals.rs2_path} onClick={setSelectedInfo} />
              <Box x={500} y={600} w={100} h={100} label="IMM\nGEN" info="Sign-extends immediate values." active={activeSignals.imm_path} onClick={setSelectedInfo} />
              <Box x={800} y={375} w={100} h={100} label="ALU" info="Arithmetic Logic Unit: Performs math/logic." active={activeSignals.alu_in1} onClick={setSelectedInfo} />
              <Box x={1000} y={370} w={100} h={140} label="DATA\nMEM" info="Data Memory: RAM for load/store operations." active={activeSignals.mem_access} onClick={setSelectedInfo} />
              
              {/* Muxes & Adders */}
              <Box x={1200} y={400} w={40} h={60} type="adder" label="+" info="PC Incrementer: PC = PC + 4" onClick={setSelectedInfo} />
              <Box x={1150} y={50} w={100} h={100} type="adder" label="+" info="Branch Adder: Target = PC + Offset" active={activeSignals.signals?.Branch} onClick={setSelectedInfo} />
              <Box x={1300} y={400} w={40} h={60} type="mux" label="M" info="PC Source Mux: Selects between PC+4 and Branch Target" active={activeSignals.signals?.Branch} onClick={setSelectedInfo} />
              <Box x={760} y={420} w={30} h={50} type="mux" label="M" info="ALU Src Mux: Selects between Register and Immediate" active={activeSignals.signals?.ALUSrc} onClick={setSelectedInfo} />
              <Box x={1220} y={420} w={30} h={50} type="mux" label="M" info="MemToReg Mux: Selects between ALU result and Memory data" active={activeSignals.signals?.MemToReg} onClick={setSelectedInfo} />
            </svg>

            {/* Floating Info Panel */}
            <AnimatePresence>
              {selectedInfo && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute top-10 right-10 w-80 glass-panel p-8 border-brand-primary/30 shadow-2xl z-50"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-widest">Hardware Analysis</h4>
                    <X className="w-4 h-4 text-zinc-600 cursor-pointer hover:text-white" onClick={() => setSelectedInfo(null)} />
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed font-mono">{selectedInfo}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="p-6 bg-zinc-950/80 border-t border-white/5 flex justify-between items-center glass-panel">
          <div className="flex gap-8">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Hardware Active</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Control Logic High</span>
            </div>
          </div>
          <div className="text-[10px] text-zinc-700 font-mono uppercase tracking-tighter">
            [ System: {arch} ] [ Cycle: Single ] [ Fidelity: Ultra-High ]
          </div>
        </div>
      </div>
    </div>
  );
};

const DatapathVisualizer = ({ arch }: { arch: string }) => {
  const [instruction, setInstruction] = useState("");
  const [signals, setSignals] = useState<Record<string, string>>({});
  const [selectedComp, setSelectedComp] = useState<string | null>(null);

  const analyzeInstruction = () => {
    const op = instruction.split(" ")[0].toUpperCase();
    const newSignals: Record<string, string> = {
      RegDst: "0", ALUSrc: "0", MemtoReg: "0", RegWrite: "0",
      MemRead: "0", MemWrite: "0", Branch: "0", ALUOp: "00",
      ALUControl: "0000", PCSrc: "0"
    };

    if (["ADD", "ADDU", "ADDI", "ADDIU"].includes(op)) {
      newSignals.RegWrite = "1"; newSignals.ALUOp = "10"; newSignals.ALUControl = "0010";
      if (op.includes("I")) newSignals.ALUSrc = "1"; else newSignals.RegDst = "1";
    } else if (op === "LW") {
      newSignals.ALUSrc = "1"; newSignals.MemtoReg = "1"; newSignals.RegWrite = "1"; newSignals.MemRead = "1"; newSignals.ALUControl = "0010";
    } else if (op === "SW") {
      newSignals.ALUSrc = "1"; newSignals.MemWrite = "1"; newSignals.ALUControl = "0010";
    } else if (op === "BEQ") {
      newSignals.Branch = "1"; newSignals.ALUOp = "01"; newSignals.ALUControl = "0110";
    }
    setSignals(newSignals);
  };

  const components: Record<string, any> = {
    PC: { title: "Program Counter", desc: "Holds the address of the current instruction. Incremented by 4 every cycle unless a branch/jump occurs.", status: "Active" },
    IM: { title: "Instruction Memory", desc: "Stores the program code. Fetches the 32-bit instruction word based on the PC address.", status: "Fetching..." },
    RF: { title: "Register File", desc: "Contains 32 general-purpose registers. Reads two source registers and writes to one destination register.", status: signals.RegWrite === "1" ? "Writing" : "Reading" },
    ALU: { title: "Arithmetic Logic Unit", desc: "Performs arithmetic (ADD, SUB) and logical (AND, OR) operations. Controlled by ALUControl signals.", status: `Op: ${signals.ALUControl}` },
    DM: { title: "Data Memory", desc: "Stores application data. Accessed during Load (LW) and Store (SW) instructions.", status: signals.MemRead === "1" ? "Reading" : signals.MemWrite === "1" ? "Writing" : "Idle" },
    CU: { title: "Control Unit", desc: "Decodes the opcode and generates control signals for all other components.", status: "Decoding" }
  };

  return (
    <div className="p-6 space-y-8 min-h-[700px]">
      <div className="flex gap-4 items-end">
        <div className="flex-1 space-y-2">
          <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">CPU Datapath Analysis</label>
          <input 
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g. ADD $t0, $s1, $s2"
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-sm font-mono text-white outline-none focus:border-brand-primary transition-all"
          />
        </div>
        <Button onClick={analyzeInstruction} className="bg-brand-primary text-black hover:bg-brand-primary/90 h-12 px-8 font-black skew-x-[-12deg]">
          <span className="skew-x-[12deg]">SIMULATE FLOW</span>
        </Button>
      </div>

      <div className="relative h-[500px] border border-white/10 rounded-2xl bg-zinc-950/50 overflow-hidden p-8 shadow-2xl">
        {/* Datapath SVG Overlay */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
          {/* PC to IM */}
          <path d="M 80 250 H 150" stroke={signals.ALUOp ? "#00ff9d" : "#333"} strokeWidth="2" fill="none" className="animate-pulse" />
          {/* IM to RF */}
          <path d="M 230 250 H 300" stroke={signals.ALUOp ? "#00ff9d" : "#333"} strokeWidth="2" fill="none" />
          {/* RF to ALU */}
          <path d="M 380 230 H 450" stroke={signals.ALUOp ? "#00ff9d" : "#333"} strokeWidth="2" fill="none" />
          <path d="M 380 270 H 450" stroke={signals.ALUSrc === "0" ? "#00ff9d" : "#333"} strokeWidth="2" fill="none" />
          {/* ALU to DM */}
          <path d="M 530 250 H 600" stroke={signals.MemRead === "1" || signals.MemWrite === "1" ? "#00ff9d" : "#333"} strokeWidth="2" fill="none" />
          {/* DM to WB */}
          <path d="M 680 250 H 750 V 350 H 340 V 300" stroke={signals.MemtoReg === "1" ? "#00ff9d" : "#333"} strokeWidth="2" fill="none" />
        </svg>

        <div className="relative z-10 flex items-center justify-between h-full">
          {/* PC */}
          <motion.button 
            whileHover={{ scale: 1.05 }}
            onClick={() => setSelectedComp("PC")}
            className={cn("w-16 h-24 border-2 rounded flex flex-col items-center justify-center transition-all", selectedComp === "PC" ? "border-brand-primary bg-brand-primary/10" : "border-zinc-800 bg-zinc-900")}
          >
            <span className="text-[10px] font-black text-zinc-500">PC</span>
          </motion.button>

          {/* Instruction Memory */}
          <motion.button 
            whileHover={{ scale: 1.05 }}
            onClick={() => setSelectedComp("IM")}
            className={cn("w-24 h-32 border-2 rounded-lg flex flex-col items-center justify-center transition-all", selectedComp === "IM" ? "border-brand-primary bg-brand-primary/10" : "border-zinc-800 bg-zinc-900")}
          >
            <span className="text-[10px] font-black text-zinc-500">INST<br/>MEM</span>
          </motion.button>

          {/* Register File */}
          <motion.button 
            whileHover={{ scale: 1.05 }}
            onClick={() => setSelectedComp("RF")}
            className={cn("w-28 h-40 border-2 rounded-xl flex flex-col items-center justify-center transition-all", selectedComp === "RF" ? "border-brand-primary bg-brand-primary/10" : "border-zinc-800 bg-zinc-900")}
          >
            <span className="text-[10px] font-black text-zinc-500">REGISTERS</span>
            <div className="mt-2 space-y-1">
              <div className="w-12 h-1 bg-zinc-800 rounded-full" />
              <div className="w-12 h-1 bg-zinc-800 rounded-full" />
              <div className="w-12 h-1 bg-zinc-800 rounded-full" />
            </div>
          </motion.button>

          {/* ALU */}
          <motion.button 
            whileHover={{ scale: 1.05 }}
            onClick={() => setSelectedComp("ALU")}
            className={cn("w-24 h-24 border-2 rounded-lg rotate-45 flex items-center justify-center transition-all", selectedComp === "ALU" ? "border-brand-primary bg-brand-primary/10" : "border-zinc-800 bg-zinc-900")}
          >
            <span className="-rotate-45 text-[10px] font-black text-zinc-500">ALU</span>
          </motion.button>

          {/* Data Memory */}
          <motion.button 
            whileHover={{ scale: 1.05 }}
            onClick={() => setSelectedComp("DM")}
            className={cn("w-24 h-32 border-2 rounded-lg flex flex-col items-center justify-center transition-all", selectedComp === "DM" ? "border-brand-primary bg-brand-primary/10" : "border-zinc-800 bg-zinc-900")}
          >
            <span className="text-[10px] font-black text-zinc-500">DATA<br/>MEM</span>
          </motion.button>
        </div>

        {/* Component Info Panel */}
        <AnimatePresence>
          {selectedComp && (
            <motion.div 
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="absolute top-8 right-8 w-64 glass-panel p-6 space-y-4 border-brand-primary/30"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-brand-primary uppercase tracking-widest">{components[selectedComp].title}</h3>
                <Button variant="ghost" size="icon" onClick={() => setSelectedComp(null)} className="h-6 w-6 text-zinc-500">
                  <X className="w-3 h-3" />
                </Button>
              </div>
              <p className="text-[10px] text-zinc-400 leading-relaxed font-mono">{components[selectedComp].desc}</p>
              <div className="pt-4 border-t border-white/5">
                <div className="flex justify-between text-[9px] font-bold">
                  <span className="text-zinc-500 uppercase">Status:</span>
                  <span className="text-brand-primary">{components[selectedComp].status}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Control Signals */}
        <div className="absolute bottom-8 left-8 flex gap-4">
          {Object.entries(signals).slice(0, 4).map(([name, val]) => (
            <div key={name} className="glass-panel px-3 py-1 flex items-center gap-2 border-white/5">
              <span className="text-[8px] font-bold text-zinc-500 uppercase">{name}</span>
              <span className={cn("text-[8px] font-mono", val === "1" ? "text-brand-primary" : "text-zinc-700")}>{val}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="p-4 bg-brand-primary/5 border border-brand-primary/20 rounded-xl flex items-start gap-4">
        <Info className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
        <p className="text-[10px] text-zinc-400 leading-relaxed">
          <span className="text-brand-primary font-bold">Interactive Mode:</span> Click on any CPU component (PC, Registers, ALU, etc.) to view its internal state and role in the current instruction's execution cycle. The green paths represent active data flow.
        </p>
      </div>
    </div>
  );
};

const LocalRunner = ({ code, lang }: { code: string, lang: string }) => {
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runCode = () => {
    setIsRunning(true);
    setOutput(["[SYSTEM] Initializing local environment...", "[SYSTEM] Running code..."]);
    
    setTimeout(() => {
      const newOutput: string[] = [];
      try {
        if (lang === "cpp" || lang === "c") {
          // Simple regex-based interpreter for basic C++/C
          const variables: Record<string, number> = {};
          const lines = code.split("\n");
          
          lines.forEach(line => {
            const trimmed = line.trim();
            
            // Match int a = 5;
            const varMatch = trimmed.match(/(?:int|float|double)\s+([a-zA-Z_]\w*)\s*=\s*([^;]+);/);
            if (varMatch) {
              const name = varMatch[1];
              const expr = varMatch[2];
              // Basic expression eval
              let val = 0;
              try {
                // Replace variables in expression
                let processedExpr = expr;
                Object.keys(variables).forEach(v => {
                  processedExpr = processedExpr.replace(new RegExp(`\\b${v}\\b`, 'g'), variables[v].toString());
                });
                val = eval(processedExpr);
              } catch(e) {}
              variables[name] = val;
            }
            
            // Match a = a + b;
            const assignMatch = trimmed.match(/([a-zA-Z_]\w*)\s*=\s*([^;]+);/);
            if (assignMatch && !trimmed.startsWith("int") && !trimmed.startsWith("float") && !trimmed.startsWith("double")) {
              const name = assignMatch[1];
              const expr = assignMatch[2];
              if (variables[name] !== undefined) {
                let processedExpr = expr;
                Object.keys(variables).forEach(v => {
                  processedExpr = processedExpr.replace(new RegExp(`\\b${v}\\b`, 'g'), variables[v].toString());
                });
                variables[name] = eval(processedExpr);
              }
            }

            // Match cout << "Sum: " << sum << endl;
            if (trimmed.includes("cout") || trimmed.includes("printf")) {
              let printContent = "";
              if (trimmed.includes("cout")) {
                const parts = trimmed.split("<<").slice(1);
                parts.forEach(p => {
                  const part = p.trim().replace(/;$/, "").replace(/^std::/, "");
                  if (part.startsWith("\"") && part.endsWith("\"")) {
                    printContent += part.slice(1, -1);
                  } else if (variables[part] !== undefined) {
                    printContent += variables[part];
                  } else if (part === "endl") {
                    printContent += "\n";
                  }
                });
              } else if (trimmed.includes("printf")) {
                const match = trimmed.match(/printf\s*\(\s*"([^"]*)"\s*(?:,\s*([^)]+))?\s*\)/);
                if (match) {
                  let fmt = match[1];
                  const args = match[2] ? match[2].split(",").map(a => a.trim()) : [];
                  args.forEach(arg => {
                    if (variables[arg] !== undefined) {
                      fmt = fmt.replace(/%d|%f|%s/, variables[arg].toString());
                    }
                  });
                  printContent = fmt;
                }
              }
              if (printContent) newOutput.push(`[OUTPUT] ${printContent}`);
            }
          });
        } else if (lang === "python") {
          // Simple Python interpreter
          const variables: Record<string, any> = {};
          const lines = code.split("\n");
          lines.forEach(line => {
            const trimmed = line.trim();
            if (trimmed.startsWith("#") || !trimmed) return;
            
            if (trimmed.includes("print(")) {
              const match = trimmed.match(/print\s*\((.*)\)/);
              if (match) {
                const expr = match[1];
                let processedExpr = expr;
                Object.keys(variables).forEach(v => {
                  processedExpr = processedExpr.replace(new RegExp(`\\b${v}\\b`, 'g'), variables[v].toString());
                });
                try {
                  newOutput.push(`[OUTPUT] ${eval(processedExpr)}`);
                } catch(e) {
                  newOutput.push(`[OUTPUT] ${expr.replace(/['"]/g, "")}`);
                }
              }
            } else if (trimmed.includes("=")) {
              const [name, expr] = trimmed.split("=").map(s => s.trim());
              let processedExpr = expr;
              Object.keys(variables).forEach(v => {
                processedExpr = processedExpr.replace(new RegExp(`\\b${v}\\b`, 'g'), variables[v].toString());
              });
              try {
                variables[name] = eval(processedExpr);
              } catch(e) {}
            }
          });
        } else {
          newOutput.push("[SYSTEM] Local execution not supported for this language yet.");
        }
      } catch (err) {
        newOutput.push(`[ERROR] ${err instanceof Error ? err.message : String(err)}`);
      }
      
      setOutput(prev => [...prev, ...newOutput, "[SYSTEM] Execution finished."]);
      setIsRunning(false);
    }, 800);
  };

  useEffect(() => {
    runCode();
  }, [code, lang]);

  return (
    <div className="flex flex-col h-full bg-black/60 font-mono text-xs">
      <div className="p-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-brand-primary" />
          <span className="font-bold uppercase tracking-widest text-zinc-400">Local Runtime</span>
        </div>
        <Button size="sm" onClick={runCode} disabled={isRunning} className="bg-brand-primary text-black hover:bg-brand-primary/90 h-7 px-3 text-[10px] font-bold">
          {isRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 mr-1" />} RE-RUN
        </Button>
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-1">
          {output.map((line, i) => (
            <div key={i} className={cn(
              line.startsWith("[SYSTEM]") ? "text-zinc-600" : 
              line.startsWith("[OUTPUT]") ? "text-white font-bold bg-white/5 px-2 py-1 rounded border-l-2 border-brand-primary" : 
              line.startsWith("[ERROR]") ? "text-red-400 font-bold bg-red-400/5 px-2 py-1 rounded border-l-2 border-red-500" :
              "text-zinc-400"
            )}>
              {line.startsWith("[OUTPUT]") ? line.replace("[OUTPUT] ", "> ") : line.startsWith("[ERROR]") ? line.replace("[ERROR] ", "! ") : line}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

const CyberDebugger = ({ arch, code, result }: { arch: string, code: string, result?: CompileResult }) => {
  const pcRef = React.useRef(0);
  const shouldRunRef = React.useRef(false);
  const [pc, setPc] = useState(0);
  const [registers, setRegisters] = useState<Record<string, string>>({});
  const [memory, setMemory] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<"regs" | "mem" | "console">("regs");
  const [logs, setLogs] = useState<string[]>([]);
  const [breakpoints, setBreakpoints] = useState<Set<number>>(new Set());

  const lines = React.useMemo(() => code.split("\n").filter(l => l.trim() && !l.startsWith(";")), [code]);

  const toggleBreakpoint = (index: number) => {
    const newBreakpoints = new Set(breakpoints);
    if (newBreakpoints.has(index)) {
      newBreakpoints.delete(index);
    } else {
      newBreakpoints.add(index);
    }
    setBreakpoints(newBreakpoints);
  };

  const highlightAsm = (line: string) => {
    const parts = line.trim().split(/[\s,]+/);
    if (parts.length === 0) return line;

    const op = parts[0];
    const isOp = /^[a-z]{2,5}$/i.test(op);
    
    if (line.includes(":")) {
      return <span className="text-brand-secondary font-bold">{line}</span>;
    }

    if (isOp) {
      const rest = line.trim().substring(op.length);
      return (
        <>
          <span className="text-brand-primary font-bold">{op}</span>
          <span className="text-zinc-300">{rest}</span>
        </>
      );
    }

    return <span className="text-zinc-500">{line}</span>;
  };

  useEffect(() => {
    pcRef.current = 0;
    setPc(0);
    // ... rest of initialization
    // Initialize registers based on architecture
    const getInitialRegs = () => {
      const regs: Record<string, string> = {};
      const is64 = arch.includes("64") || arch.includes("arm64");
      const hexLen = is64 ? 16 : 8;
      const zeroVal = "0x" + "0".repeat(hexLen);

      if (arch === "x86") {
        ["EAX", "EBX", "ECX", "EDX", "ESI", "EDI", "ESP", "EBP", "EIP", "EFLAGS"].forEach(r => regs[r] = zeroVal);
      } else if (arch === "x86_64") {
        ["RAX", "RBX", "RCX", "RDX", "RSI", "RDI", "RSP", "RBP", "R8", "R9", "R10", "R11", "R12", "R13", "R14", "R15", "RIP", "RFLAGS"].forEach(r => regs[r] = zeroVal);
      } else if (arch === "arm") {
        for (let i = 0; i <= 12; i++) regs[`R${i}`] = zeroVal;
        ["SP", "LR", "PC", "CPSR"].forEach(r => regs[r] = zeroVal);
      } else if (arch === "arm64") {
        for (let i = 0; i <= 30; i++) regs[`X${i}`] = zeroVal;
        ["SP", "PC", "PSTATE"].forEach(r => regs[r] = zeroVal);
      } else if (arch.startsWith("riscv")) {
        const names = ["zero", "ra", "sp", "gp", "tp", "t0", "t1", "t2", "s0", "s1", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "t3", "t4", "t5", "t6"];
        names.forEach((n, i) => regs[`x${i} (${n})`] = zeroVal);
        regs["pc"] = zeroVal;
      } else if (arch.startsWith("mips")) {
        const names = ["zero", "at", "v0", "v1", "a0", "a1", "a2", "a3", "t0", "t1", "t2", "t3", "t4", "t5", "t6", "t7", "s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "t8", "t9", "k0", "k1", "gp", "sp", "fp", "ra"];
        names.forEach((n, i) => regs[`$${i} (${n})`] = zeroVal);
        ["pc", "hi", "lo"].forEach(r => regs[r] = zeroVal);
      } else if (arch === "6502") {
        ["A", "X", "Y", "PC", "S", "P"].forEach(r => regs[r] = "0x00");
      }
      return regs;
    };

    setRegisters(getInitialRegs());
    setMemory({});
    setLogs(["[SYSTEM] Debugger ready."]);
  }, [arch]);

  const step = (batchSize = 1) => {
    if (pcRef.current >= lines.length) {
      setLogs(prev => [...prev.slice(-99), "[SYSTEM] Program execution finished."]);
      return false;
    }
    
    let currentPc = pcRef.current;
    const newLogs: string[] = [];
    const newRegs = { ...registers };
    const newMemory = { ...memory };

    const getVal = (v: string) => {
      if (v.startsWith("0x")) return parseInt(v, 16);
      if (newRegs[v] !== undefined) return parseInt(newRegs[v], 16);
      if (!isNaN(parseInt(v))) return parseInt(v);
      return 0;
    };

    const setVal = (target: string, val: number) => {
      const is64 = arch.includes("64") || arch.includes("arm64");
      const hex = "0x" + (val >>> 0).toString(16).padStart(is64 ? 16 : 8, '0');
      
      if (newRegs[target] !== undefined) {
        newRegs[target] = hex;
      } else if (target.startsWith("[") && target.endsWith("]")) {
        // Simple memory mock [rbp-4]
        newMemory[target] = hex;
      }
    };

    for (let i = 0; i < batchSize && currentPc < lines.length; i++) {
      const currentLine = lines[currentPc].trim();
      
      // Check for breakpoint (only if not the first step of a run)
      if (i > 0 && breakpoints.has(currentPc)) {
        setLogs(prev => [...prev.slice(-99), `[SYSTEM] Breakpoint hit at line ${currentPc}`]);
        setIsRunning(false);
        break;
      }
      
      // Detect output-like instructions
      if (currentLine.toLowerCase().includes("cout") || 
          currentLine.toLowerCase().includes("printf") || 
          currentLine.toLowerCase().includes("puts") ||
          currentLine.toLowerCase().includes("write")) {
        
        let output = "";
        if (currentLine.includes(".LC")) {
          const label = currentLine.match(/\.LC\d+/)?.[0];
          if (label) {
            const stringMatch = code.split("\n").find(l => l.includes(label + ":") && l.includes(".string"));
            if (stringMatch) {
              output = stringMatch.split(".string")[1].trim().replace(/"/g, "");
            }
          }
        }
        
        if (!output) {
          // Try to find the value being printed (usually in ESI/RSI or A0)
          const val = getVal("RSI") || getVal("ESI") || getVal("a0") || getVal("RAX") || getVal("EAX");
          output = `[OUTPUT] ${val}`;
        } else {
          // If it's a string like "Sum: ", try to find the next value
          const val = getVal("RSI") || getVal("ESI") || getVal("a0") || getVal("RAX") || getVal("EAX");
          output = `[OUTPUT] ${output}${val}`;
        }
        newLogs.push(output);
      }
      
      // Emulator logic
      const parts = currentLine.split(/[\s,]+/);
      const op = parts[0].toLowerCase();
      
      if (op === "mov" || op === "li" || op === "ldr") {
        setVal(parts[1], getVal(parts[2]));
      } else if (op === "add") {
        setVal(parts[1], getVal(parts[1]) + getVal(parts[2]));
      } else if (op === "sub") {
        setVal(parts[1], getVal(parts[1]) - getVal(parts[2]));
      } else if (op === "imul" || op === "mul") {
        setVal(parts[1], getVal(parts[1]) * getVal(parts[2]));
      } else if (op === "push") {
        // Mock stack
        setVal("[sp]", getVal(parts[1]));
      }
      
      currentPc++;
    }
    
    if (newLogs.some(l => l.startsWith("[OUTPUT]"))) {
      setActiveTab("console");
    }
    
    pcRef.current = currentPc;
    setPc(currentPc);
    setRegisters(newRegs);
    setMemory(newMemory);
    setLogs(prev => [...prev.slice(-(100 - newLogs.length)), ...newLogs]);
    return currentPc < lines.length;
  };

  const runToEnd = () => {
    if (isRunning) {
      shouldRunRef.current = false;
      setIsRunning(false);
      setLogs(prev => [...prev.slice(-99), "[SYSTEM] Execution paused by user."]);
      return;
    }
    
    shouldRunRef.current = true;
    setIsRunning(true);
    
    // If we have real execution results, use them
    if (result && (result.stdout || result.stderr)) {
      setLogs(prev => [
        ...prev.slice(-90),
        "[SYSTEM] Running on real hardware via Compiler Explorer...",
        ...(result.stdout ? result.stdout.split("\n").map(l => `[OUTPUT] ${l}`) : []),
        ...(result.stderr ? result.stderr.split("\n").map(l => `[ERROR] ${l}`) : []),
        `[SYSTEM] Execution finished with exit code ${result.exitCode}`
      ]);
      setActiveTab("console");
      setIsRunning(false);
      shouldRunRef.current = false;
      return;
    }

    const startTime = performance.now();
    
    const executeBatch = () => {
      if (!shouldRunRef.current || pcRef.current >= lines.length) {
        setIsRunning(false);
        shouldRunRef.current = false;
        return;
      }

      const hasMore = step(50);
      
      if (!hasMore) {
        setIsRunning(false);
        shouldRunRef.current = false;
        const endTime = performance.now();
        setLogs(prev => [
          ...prev.slice(-98), 
          `[SYSTEM] Simulation completed in ${(endTime - startTime).toFixed(2)}ms.`, 
          "[SYSTEM] Exit code: 0 (Success)"
        ]);
        return;
      }
      
      requestAnimationFrame(executeBatch);
    };
    
    requestAnimationFrame(executeBatch);
  };

  return (
    <div className="flex flex-col h-full min-h-[500px] md:h-[600px] bg-black/40 overflow-hidden">
      {/* Toolbar */}
      <div className="p-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02] shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Button size="sm" onClick={step} disabled={isRunning} className="bg-brand-primary text-black hover:bg-brand-primary/90 h-8 px-4 font-bold">
            <Play className="w-3 h-3 mr-2" /> STEP
          </Button>
          <Button size="sm" onClick={runToEnd} className={cn("h-8 px-4 font-bold transition-all", isRunning ? "bg-red-500 hover:bg-red-600 text-white" : "bg-brand-secondary text-black hover:bg-brand-secondary/90")}>
            {isRunning ? <><X className="w-3 h-3 mr-2" /> STOP</> : <><ArrowRight className="w-3 h-3 mr-2" /> RUN ALL</>}
          </Button>
          {result && (result.stdout || result.stderr) && (
            <Button size="sm" onClick={runToEnd} variant="outline" className="border-brand-primary/30 text-brand-primary hover:bg-brand-primary/10 h-8 px-4 font-bold">
              <Zap className="w-3 h-3 mr-2" /> REAL RUN
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => {pcRef.current = 0; setPc(0); setLogs(["[SYSTEM] Debugger reset."]);}} className="border-white/10 text-zinc-400 hover:text-white h-8">
            RESET
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Badge className="bg-brand-secondary/20 text-brand-secondary border-brand-secondary/30 text-[9px]">PC: {pc.toString().padStart(4, '0')}</Badge>
          <Badge className="bg-zinc-800 text-zinc-400 border-white/5 text-[9px] uppercase">{arch}</Badge>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Code View */}
        <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-white/10 flex flex-col overflow-hidden min-w-0">
          <div className="p-2 bg-black/60 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-white/5 shrink-0">Source Execution</div>
          <ScrollArea className="flex-1 h-full">
            <div className="p-4 font-mono text-xs space-y-1">
              {lines.map((line, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex gap-4 px-2 py-0.5 rounded transition-colors cursor-pointer group", 
                    pc === i ? "bg-brand-primary/20 text-brand-primary border-l-2 border-brand-primary" : "text-zinc-500 hover:bg-white/5"
                  )}
                  onClick={() => toggleBreakpoint(i)}
                >
                  <div className="flex items-center gap-2 w-10 shrink-0">
                    {breakpoints.has(i) && <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                    <span className="opacity-30">{i.toString().padStart(3, '0')}</span>
                  </div>
                  <span className="truncate block">{highlightAsm(line)}</span>
                </div>
              ))}
              {lines.length === 0 && <div className="text-zinc-700 italic">No code to simulate. Compile first.</div>}
            </div>
          </ScrollArea>
        </div>

        {/* State View */}
        <div className="w-full md:w-1/2 flex flex-col overflow-hidden min-w-0">
          <div className="flex border-b border-white/10 shrink-0">
            <button onClick={() => setActiveTab("regs")} className={cn("flex-1 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors", activeTab === "regs" ? "text-brand-primary border-b border-brand-primary bg-brand-primary/5" : "text-zinc-500 hover:text-zinc-300")}>Registers</button>
            <button onClick={() => setActiveTab("mem")} className={cn("flex-1 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors", activeTab === "mem" ? "text-brand-secondary border-b border-brand-secondary bg-brand-secondary/5" : "text-zinc-500 hover:text-zinc-300")}>Memory</button>
            <button onClick={() => setActiveTab("console")} className={cn("flex-1 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors", activeTab === "console" ? "text-brand-accent border-b border-brand-accent bg-brand-accent/5" : "text-zinc-500 hover:text-zinc-300")}>Terminal</button>
          </div>

          <ScrollArea className="flex-1 h-full">
            <div className="p-4">
              {activeTab === "regs" && (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(registers).map(([name, val]) => (
                    <div key={name} className="flex flex-col p-2 bg-white/[0.02] border border-white/5 rounded group hover:border-brand-primary/30 transition-colors">
                      <span className="text-[9px] text-zinc-500 font-bold group-hover:text-brand-primary transition-colors">{name}</span>
                      <span className="text-xs font-mono text-zinc-200">{val}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === "mem" && (
                <div className="space-y-1">
                  {Object.entries(memory).map(([addr, val]) => (
                    <div key={addr} className="flex items-center gap-4 px-3 py-1 bg-white/[0.02] border border-white/5 rounded font-mono text-xs">
                      <span className="text-zinc-600 w-24">{addr}</span>
                      <span className="text-brand-secondary">{val}</span>
                      <span className="text-zinc-700 ml-auto">....</span>
                    </div>
                  ))}
                  {Object.keys(memory).length === 0 && <div className="text-zinc-700 italic">Memory is empty.</div>}
                </div>
              )}
              {activeTab === "console" && (
                <div className="font-mono text-[10px] text-zinc-400 space-y-1 break-all">
                  {logs.map((log, i) => (
                    <p key={i} className={cn(
                      log.startsWith("[SYSTEM]") ? "text-zinc-600" : 
                      log.startsWith("[OUTPUT]") ? "text-white font-bold bg-white/5 px-2 py-1 rounded border-l-2 border-brand-primary" : 
                      log.startsWith("[ERROR]") ? "text-red-400 font-bold bg-red-400/5 px-2 py-1 rounded border-l-2 border-red-500" :
                      "text-zinc-400",
                      "whitespace-pre-wrap"
                    )}>{log.startsWith("[OUTPUT]") ? log.replace("[OUTPUT] ", "> ") : log.startsWith("[ERROR]") ? log.replace("[ERROR] ", "! ") : log}</p>
                  ))}
                  {logs.length === 0 && <div className="text-zinc-700 italic">No output yet. Run the program.</div>}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};

const InstructionDecoder = ({ arch }: { arch: string }) => {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const handleDecode = () => {
    // Simple mock decoding logic for demonstration
    if (!input) return;
    setOutput(`DECODING [${arch.toUpperCase()}]...\n\nInput: ${input}\nResult: MOV EAX, 0x1 (Mock)\nCycles: 1\nFlags: None`);
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold text-zinc-500 uppercase">Machine Code (Hex/Binary)</label>
        <div className="flex gap-2">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0x012B4820"
            className="flex-1 bg-black/40 border border-white/10 rounded px-3 py-2 text-sm font-mono text-white focus:border-brand-primary outline-none"
          />
          <Button onClick={handleDecode} className="bg-brand-primary text-black hover:bg-brand-primary/90 h-10">
            DECODE
          </Button>
        </div>
      </div>
      <div className="bg-black/60 border border-white/5 rounded p-4 min-h-[120px] font-mono text-xs text-brand-primary/80 whitespace-pre">
        {output || "Enter machine code to decode..."}
      </div>
    </div>
  );
};

const GreenCardReference = ({ arch }: { arch: string }) => {
  const [search, setSearch] = useState("");
  
  const archData: Record<string, any[]> = {
    mips: [
      { op: "ADD", desc: "Add (with overflow)", format: "R", syntax: "add $d, $s, $t", hex: "00ss ttdd d020" },
      { op: "ADDU", desc: "Add unsigned (no overflow)", format: "R", syntax: "addu $d, $s, $t", hex: "00ss ttdd d021" },
      { op: "ADDI", desc: "Add immediate (with overflow)", format: "I", syntax: "addi $t, $s, imm", hex: "08ss ttii iiii" },
      { op: "ADDIU", desc: "Add immediate unsigned", format: "I", syntax: "addiu $t, $s, imm", hex: "09ss ttii iiii" },
      { op: "AND", desc: "Bitwise AND", format: "R", syntax: "and $d, $s, $t", hex: "00ss ttdd d024" },
      { op: "ANDI", desc: "Bitwise AND immediate", format: "I", syntax: "andi $t, $s, imm", hex: "0Css ttii iiii" },
      { op: "OR", desc: "Bitwise OR", format: "R", syntax: "or $d, $s, $t", hex: "00ss ttdd d025" },
      { op: "ORI", desc: "Bitwise OR immediate", format: "I", syntax: "ori $t, $s, imm", hex: "0Dss ttii iiii" },
      { op: "XOR", desc: "Bitwise XOR", format: "R", syntax: "xor $d, $s, $t", hex: "00ss ttdd d026" },
      { op: "XORI", desc: "Bitwise XOR immediate", format: "I", syntax: "xori $t, $s, imm", hex: "0Ess ttii iiii" },
      { op: "NOR", desc: "Bitwise NOR", format: "R", syntax: "nor $d, $s, $t", hex: "00ss ttdd d027" },
      { op: "SLL", desc: "Shift left logical", format: "R", syntax: "sll $d, $t, shamt", hex: "000t tddd aa00" },
      { op: "SRL", desc: "Shift right logical", format: "R", syntax: "srl $d, $t, shamt", hex: "000t tddd aa02" },
      { op: "SRA", desc: "Shift right arithmetic", format: "R", syntax: "sra $d, $t, shamt", hex: "000t tddd aa03" },
      { op: "SLLV", desc: "Shift left logical variable", format: "R", syntax: "sllv $d, $t, $s", hex: "00ss ttdd d004" },
      { op: "SRLV", desc: "Shift right logical variable", format: "R", syntax: "srlv $d, $t, $s", hex: "00ss ttdd d006" },
      { op: "SRAV", desc: "Shift right arithmetic variable", format: "R", syntax: "srav $d, $t, $s", hex: "00ss ttdd d007" },
      { op: "SLT", desc: "Set on less than", format: "R", syntax: "slt $d, $s, $t", hex: "00ss ttdd d02A" },
      { op: "SLTI", desc: "Set on less than immediate", format: "I", syntax: "slti $t, $s, imm", hex: "0Ass ttii iiii" },
      { op: "BEQ", desc: "Branch if equal", format: "I", syntax: "beq $s, $t, label", hex: "04ss ttii iiii" },
      { op: "BNE", desc: "Branch if not equal", format: "I", syntax: "bne $s, $t, label", hex: "05ss ttii iiii" },
      { op: "BGTZ", desc: "Branch if > 0", format: "I", syntax: "bgtz $s, label", hex: "07ss 00ii iiii" },
      { op: "BLEZ", desc: "Branch if <= 0", format: "I", syntax: "blez $s, label", hex: "06ss 00ii iiii" },
      { op: "BGEZ", desc: "Branch if >= 0", format: "I", syntax: "bgez $s, label", hex: "01ss 0001 iiii" },
      { op: "BLTZ", desc: "Branch if < 0", format: "I", syntax: "bltz $s, label", hex: "01ss 0000 iiii" },
      { op: "LW", desc: "Load word", format: "I", syntax: "lw $t, offset($s)", hex: "23ss ttii iiii" },
      { op: "LH", desc: "Load halfword", format: "I", syntax: "lh $t, offset($s)", hex: "21ss ttii iiii" },
      { op: "LHU", desc: "Load halfword unsigned", format: "I", syntax: "lhu $t, offset($s)", hex: "25ss ttii iiii" },
      { op: "LB", desc: "Load byte", format: "I", syntax: "lb $t, offset($s)", hex: "20ss ttii iiii" },
      { op: "LBU", desc: "Load byte unsigned", format: "I", syntax: "lbu $t, offset($s)", hex: "24ss ttii iiii" },
      { op: "LUI", desc: "Load upper immediate", format: "I", syntax: "lui $t, imm", hex: "0F00 ttii iiii" },
      { op: "SW", desc: "Store word", format: "I", syntax: "sw $t, offset($s)", hex: "2Bss ttii iiii" },
      { op: "SH", desc: "Store halfword", format: "I", syntax: "sh $t, offset($s)", hex: "29ss ttii iiii" },
      { op: "SB", desc: "Store byte", format: "I", syntax: "sb $t, offset($s)", hex: "28ss ttii iiii" },
      { op: "J", desc: "Jump", format: "J", syntax: "j target", hex: "02ii iiii iiii" },
      { op: "JAL", desc: "Jump and link", format: "J", syntax: "jal target", hex: "03ii iiii iiii" },
      { op: "JR", desc: "Jump register", format: "R", syntax: "jr $s", hex: "00ss 0000 0008" },
      { op: "JALR", desc: "Jump and link register", format: "R", syntax: "jalr $d, $s", hex: "00ss 00dd d009" },
      { op: "MULT", desc: "Multiply", format: "R", syntax: "mult $s, $t", hex: "00ss tt00 0018" },
      { op: "MULTU", desc: "Multiply unsigned", format: "R", syntax: "multu $s, $t", hex: "00ss tt00 0019" },
      { op: "DIV", desc: "Divide", format: "R", syntax: "div $s, $t", hex: "00ss tt00 001A" },
      { op: "DIVU", desc: "Divide unsigned", format: "R", syntax: "divu $s, $t", hex: "00ss tt00 001B" },
      { op: "MFHI", desc: "Move from HI", format: "R", syntax: "mfhi $d", hex: "0000 00dd d010" },
      { op: "MFLO", desc: "Move from LO", format: "R", syntax: "mflo $d", hex: "0000 00dd d012" },
      { op: "MTHI", desc: "Move to HI", format: "R", syntax: "mthi $s", hex: "00ss 0000 0011" },
      { op: "MTLO", desc: "Move to LO", format: "R", syntax: "mtlo $s", hex: "00ss 0000 0013" },
      { op: "SYSCALL", desc: "System call", format: "R", syntax: "syscall", hex: "0000 0000 000C" },
      { op: "BREAK", desc: "Breakpoint", format: "R", syntax: "break", hex: "0000 0000 000D" },
    ],
    x86_64: [
      { op: "MOV", desc: "Move data", format: "Var", syntax: "mov dest, src", hex: "88 / 89 / 8A / 8B" },
      { op: "PUSH", desc: "Push onto stack", format: "Var", syntax: "push src", hex: "FF / 50-57" },
      { op: "POP", desc: "Pop from stack", format: "Var", syntax: "pop dest", hex: "8F / 58-5F" },
      { op: "LEA", desc: "Load effective address", format: "Var", syntax: "lea dest, src", hex: "8D" },
      { op: "ADD", desc: "Add", format: "Var", syntax: "add dest, src", hex: "00-05" },
      { op: "SUB", desc: "Subtract", format: "Var", syntax: "sub dest, src", hex: "28-2D" },
      { op: "INC", desc: "Increment", format: "Var", syntax: "inc dest", hex: "FF / 40-47" },
      { op: "DEC", desc: "Decrement", format: "Var", syntax: "dec dest", hex: "FF / 48-4F" },
      { op: "NEG", desc: "Two's complement negation", format: "Var", syntax: "neg dest", hex: "F6 / F7" },
      { op: "CMP", desc: "Compare", format: "Var", syntax: "cmp dest, src", hex: "38-3D" },
      { op: "MUL", desc: "Unsigned multiply", format: "Var", syntax: "mul src", hex: "F6 / F7" },
      { op: "IMUL", desc: "Signed multiply", format: "Var", syntax: "imul src", hex: "F6 / F7" },
      { op: "DIV", desc: "Unsigned divide", format: "Var", syntax: "div src", hex: "F6 / F7" },
      { op: "IDIV", desc: "Signed divide", format: "Var", syntax: "idiv src", hex: "F6 / F7" },
      { op: "AND", desc: "Logical AND", format: "Var", syntax: "and dest, src", hex: "20-25" },
      { op: "OR", desc: "Logical OR", format: "Var", syntax: "or dest, src", hex: "08-0D" },
      { op: "XOR", desc: "Logical XOR", format: "Var", syntax: "xor dest, src", hex: "30-35" },
      { op: "NOT", desc: "Logical NOT", format: "Var", syntax: "not dest", hex: "F6 / F7" },
      { op: "SHL", desc: "Shift left", format: "Var", syntax: "shl dest, count", hex: "D0-D3" },
      { op: "SHR", desc: "Shift right", format: "Var", syntax: "shr dest, count", hex: "D0-D3" },
      { op: "JMP", desc: "Unconditional jump", format: "Var", syntax: "jmp label", hex: "EB / E9 / FF" },
      { op: "JE", desc: "Jump if equal (ZF=1)", format: "Var", syntax: "je label", hex: "74 / 0F 84" },
      { op: "JNE", desc: "Jump if not equal (ZF=0)", format: "Var", syntax: "jne label", hex: "75 / 0F 85" },
      { op: "JZ", desc: "Jump if zero (ZF=1)", format: "Var", syntax: "jz label", hex: "74 / 0F 84" },
      { op: "JNZ", desc: "Jump if not zero (ZF=0)", format: "Var", syntax: "jnz label", hex: "75 / 0F 85" },
      { op: "JG", desc: "Jump if greater (ZF=0 and SF=OF)", format: "Var", syntax: "jg label", hex: "7F / 0F 8F" },
      { op: "JGE", desc: "Jump if greater or equal (SF=OF)", format: "Var", syntax: "jge label", hex: "7D / 0F 8D" },
      { op: "JL", desc: "Jump if less (SF!=OF)", format: "Var", syntax: "jl label", hex: "7C / 0F 8C" },
      { op: "JLE", desc: "Jump if less or equal (ZF=1 or SF!=OF)", format: "Var", syntax: "jle label", hex: "7E / 0F 8E" },
      { op: "CALL", desc: "Call procedure", format: "Var", syntax: "call label", hex: "E8 / FF" },
      { op: "RET", desc: "Return from procedure", format: "Var", syntax: "ret", hex: "C3 / C2" },
      { op: "NOP", desc: "No operation", format: "Var", syntax: "nop", hex: "90" },
      { op: "SYSCALL", desc: "System call", format: "Var", syntax: "syscall", hex: "0F 05" },
    ],
    riscv: [
      { op: "ADD", desc: "Add", format: "R", syntax: "add rd, rs1, rs2", hex: "0000000 rs2 rs1 000 rd 0110011" },
      { op: "SUB", desc: "Subtract", format: "R", syntax: "sub rd, rs1, rs2", hex: "0100000 rs2 rs1 000 rd 0110011" },
      { op: "SLL", desc: "Shift Left Logical", format: "R", syntax: "sll rd, rs1, rs2", hex: "0000000 rs2 rs1 001 rd 0110011" },
      { op: "SLT", desc: "Set Less Than", format: "R", syntax: "slt rd, rs1, rs2", hex: "0000000 rs2 rs1 010 rd 0110011" },
      { op: "SLTU", desc: "Set Less Than Unsigned", format: "R", syntax: "sltu rd, rs1, rs2", hex: "0000000 rs2 rs1 011 rd 0110011" },
      { op: "XOR", desc: "XOR", format: "R", syntax: "xor rd, rs1, rs2", hex: "0000000 rs2 rs1 100 rd 0110011" },
      { op: "SRL", desc: "Shift Right Logical", format: "R", syntax: "srl rd, rs1, rs2", hex: "0000000 rs2 rs1 101 rd 0110011" },
      { op: "SRA", desc: "Shift Right Arithmetic", format: "R", syntax: "sra rd, rs1, rs2", hex: "0100000 rs2 rs1 101 rd 0110011" },
      { op: "OR", desc: "OR", format: "R", syntax: "or rd, rs1, rs2", hex: "0000000 rs2 rs1 110 rd 0110011" },
      { op: "AND", desc: "AND", format: "R", syntax: "and rd, rs1, rs2", hex: "0000000 rs2 rs1 111 rd 0110011" },
      { op: "ADDI", desc: "Add Immediate", format: "I", syntax: "addi rd, rs1, imm", hex: "imm[11:0] rs1 000 rd 0010011" },
      { op: "SLTI", desc: "Set Less Than Immediate", format: "I", syntax: "slti rd, rs1, imm", hex: "imm[11:0] rs1 010 rd 0010011" },
      { op: "XORI", desc: "XOR Immediate", format: "I", syntax: "xori rd, rs1, imm", hex: "imm[11:0] rs1 100 rd 0010011" },
      { op: "ORI", desc: "OR Immediate", format: "I", syntax: "ori rd, rs1, imm", hex: "imm[11:0] rs1 110 rd 0010011" },
      { op: "ANDI", desc: "AND Immediate", format: "I", syntax: "andi rd, rs1, imm", hex: "imm[11:0] rs1 111 rd 0010011" },
      { op: "LW", desc: "Load Word", format: "I", syntax: "lw rd, offset(rs1)", hex: "imm[11:0] rs1 010 rd 0000011" },
      { op: "LH", desc: "Load Halfword", format: "I", syntax: "lh rd, offset(rs1)", hex: "imm[11:0] rs1 001 rd 0000011" },
      { op: "LB", desc: "Load Byte", format: "I", syntax: "lb rd, offset(rs1)", hex: "imm[11:0] rs1 000 rd 0000011" },
      { op: "SW", desc: "Store Word", format: "S", syntax: "sw rs2, offset(rs1)", hex: "imm[11:5] rs2 rs1 010 imm[4:0] 0100011" },
      { op: "SH", desc: "Store Halfword", format: "S", syntax: "sh rs2, offset(rs1)", hex: "imm[11:5] rs2 rs1 001 imm[4:0] 0100011" },
      { op: "SB", desc: "Store Byte", format: "S", syntax: "sb rs2, offset(rs1)", hex: "imm[11:5] rs2 rs1 000 imm[4:0] 0100011" },
      { op: "BEQ", desc: "Branch Equal", format: "B", syntax: "beq rs1, rs2, label", hex: "imm[12|10:5] rs2 rs1 000 imm[4:1|11] 1100011" },
      { op: "BNE", desc: "Branch Not Equal", format: "B", syntax: "bne rs1, rs2, label", hex: "imm[12|10:5] rs2 rs1 001 imm[4:1|11] 1100011" },
      { op: "BLT", desc: "Branch Less Than", format: "B", syntax: "blt rs1, rs2, label", hex: "imm[12|10:5] rs2 rs1 100 imm[4:1|11] 1100011" },
      { op: "BGE", desc: "Branch Greater Equal", format: "B", syntax: "bge rs1, rs2, label", hex: "imm[12|10:5] rs2 rs1 101 imm[4:1|11] 1100011" },
      { op: "JAL", desc: "Jump and Link", format: "J", syntax: "jal rd, label", hex: "imm[20|10:1|11|19:12] rd 1101111" },
      { op: "JALR", desc: "Jump and Link Register", format: "I", syntax: "jalr rd, rs1, offset", hex: "imm[11:0] rs1 000 rd 1100111" },
      { op: "LUI", desc: "Load Upper Immediate", format: "U", syntax: "lui rd, imm", hex: "imm[31:12] rd 0110111" },
      { op: "AUIPC", desc: "Add Upper Immediate to PC", format: "U", syntax: "auipc rd, imm", hex: "imm[31:12] rd 0010111" },
      { op: "ECALL", desc: "Environment Call", format: "I", syntax: "ecall", hex: "000000000000 00000 000 00000 1110011" },
    ],
    arm64: [
      { op: "ADD", desc: "Add", format: "DP", syntax: "add rd, rn, rm", hex: "0x8B000000" },
      { op: "SUB", desc: "Subtract", format: "DP", syntax: "sub rd, rn, rm", hex: "0xCB000000" },
      { op: "AND", desc: "Bitwise AND", format: "DP", syntax: "and rd, rn, rm", hex: "0x0A000000" },
      { op: "ORR", desc: "Bitwise OR", format: "DP", syntax: "orr rd, rn, rm", hex: "0x2A000000" },
      { op: "EOR", desc: "Bitwise XOR", format: "DP", syntax: "eor rd, rn, rm", hex: "0x4A000000" },
      { op: "LDR", desc: "Load Register", format: "LS", syntax: "ldr rt, [rn, offset]", hex: "0xF9400000" },
      { op: "STR", desc: "Store Register", format: "LS", syntax: "str rt, [rn, offset]", hex: "0xF9000000" },
      { op: "B", desc: "Branch", format: "B", syntax: "b label", hex: "0x14000000" },
      { op: "BL", desc: "Branch with Link", format: "B", syntax: "bl label", hex: "0x94000000" },
      { op: "RET", desc: "Return", format: "B", syntax: "ret {rn}", hex: "0xD65F0000" },
      { op: "CMP", desc: "Compare", format: "DP", syntax: "cmp rn, rm", hex: "0xEB000000" },
      { op: "MOV", desc: "Move", format: "DP", syntax: "mov rd, rn", hex: "0x2A0003E0" },
      { op: "SVC", desc: "Supervisor Call", format: "Exc", syntax: "svc #imm", hex: "0xD4000001" },
    ]
  };

  const instructions = (archData[arch] || archData.mips).filter(i => 
    i.op.toLowerCase().includes(search.toLowerCase()) || 
    i.desc.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 p-4 min-h-full">
      <div className="relative sticky top-0 z-10 bg-zinc-950 pb-2">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${arch.toUpperCase()} instructions...`}
          className="w-full bg-black/40 border border-white/10 rounded pl-10 pr-4 py-2 text-sm text-white focus:border-brand-primary outline-none"
        />
      </div>
      <div className="border border-white/5 rounded overflow-visible">
        <table className="w-full text-[10px] font-mono border-collapse">
          <thead className="bg-white/5 text-zinc-400 uppercase sticky top-10 z-10">
            <tr>
              <th className="px-3 py-2 text-left border-b border-white/10">Mnemonic</th>
              <th className="px-3 py-2 text-left border-b border-white/10">Syntax</th>
              <th className="px-3 py-2 text-left border-b border-white/10">Description</th>
              <th className="px-3 py-2 text-left border-b border-white/10">Format</th>
              <th className="px-3 py-2 text-right border-b border-white/10">Opcode/Hex</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {instructions.map(i => (
              <tr key={i.op} className="hover:bg-white/[0.02] text-zinc-300 transition-colors">
                <td className="px-3 py-2 font-bold text-brand-primary">{i.op}</td>
                <td className="px-3 py-2 text-zinc-100 whitespace-nowrap">{i.syntax}</td>
                <td className="px-3 py-2 text-zinc-400">{i.desc}</td>
                <td className="px-3 py-2 text-zinc-500">{i.format}</td>
                <td className="px-3 py-2 text-right text-brand-secondary/70 whitespace-nowrap">{i.hex}</td>
              </tr>
            ))}
            {instructions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-zinc-600 italic">No instructions found matching your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const LogicSimulator = () => {
  const [gateA, setGateA] = useState(false);
  const [gateB, setGateB] = useState(false);
  
  return (
    <div className="p-6 flex flex-col items-center gap-8">
      <div className="flex gap-12 items-center">
        <div className="flex flex-col gap-4">
          <button 
            onClick={() => setGateA(!gateA)}
            className={cn("w-12 h-12 rounded border-2 flex items-center justify-center font-bold transition-all", gateA ? "bg-brand-primary border-brand-primary text-black" : "bg-zinc-900 border-zinc-700 text-zinc-500")}
          >
            {gateA ? "1" : "0"}
          </button>
          <button 
            onClick={() => setGateB(!gateB)}
            className={cn("w-12 h-12 rounded border-2 flex items-center justify-center font-bold transition-all", gateB ? "bg-brand-primary border-brand-primary text-black" : "bg-zinc-900 border-zinc-700 text-zinc-500")}
          >
            {gateB ? "1" : "0"}
          </button>
        </div>
        
        <div className="relative w-24 h-16 border-2 border-zinc-500 rounded-r-full flex items-center justify-center bg-zinc-900/50">
          <span className="text-[10px] font-black text-zinc-400">AND GATE</span>
          <div className="absolute -left-4 top-4 w-4 h-0.5 bg-zinc-500" />
          <div className="absolute -left-4 bottom-4 w-4 h-0.5 bg-zinc-500" />
          <div className="absolute -right-4 top-1/2 w-4 h-0.5 bg-zinc-500" />
        </div>

        <div className={cn("w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold transition-all shadow-lg", (gateA && gateB) ? "bg-brand-secondary border-brand-secondary text-black shadow-brand-secondary/40" : "bg-zinc-900 border-zinc-700 text-zinc-500")}>
          {(gateA && gateB) ? "1" : "0"}
        </div>
      </div>
      <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Interactive Logic Gate Simulation</p>
    </div>
  );
};

const DEFAULT_CODE = {
  c: `#include <stdio.h>\n\nint main() {\n    int a = 5;\n    int b = 10;\n    int sum = a + b;\n    printf("Sum: %d\\n", sum);\n    return 0;\n}`,
  cpp: `#include <iostream>\n\nint main() {\n    int a = 5;\n    int b = 10;\n    int sum = a + b;\n    std::cout << "Sum: " << sum << std::endl;\n    return 0;\n}`,
  rust: `fn main() {\n    let a = 5;\n    let b = 10;\n    let sum = a + b;\n    println!("Sum: {}", sum);\n}`,
  python: `def main():\n    a = 5\n    b = 10\n    sum = a + b\n    print(f"Sum: {sum}")\n\nif __name__ == "__main__":\n    main()`,
  go: `package main\n\nimport "fmt"\n\nfunc main() {\n    a := 5\n    b := 10\n    sum := a + b\n    fmt.Printf("Sum: %d\\n", sum)\n}`,
  swift: `let a = 5\nlet b = 10\nlet sum = a + b\nprint("Sum: \\(sum)")`,
  java: `public class Main {\n    public static void main(String[] args) {\n        int a = 5;\n        int b = 10;\n        int sum = a + b;\n        System.out.println("Sum: " + sum);\n    }\n}`,
};

export default function App() {
  const [sourceLang, setSourceLang] = useState("c");
  const [targetArch, setTargetArch] = useState("x86_64");
  const [sourceCode, setSourceCode] = useState(DEFAULT_CODE.c);
  const [assemblyCode, setAssemblyCode] = useState("");
  const [compileResult, setCompileResult] = useState<CompileResult | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isDecompiling, setIsDecompiling] = useState(false);
  const [conversionMode, setConversionMode] = useState<"godbolt" | "gemini">("godbolt");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  useEffect(() => {
    const currentDefaults = Object.values(DEFAULT_CODE);
    if (currentDefaults.includes(sourceCode)) {
      setSourceCode(DEFAULT_CODE[sourceLang as keyof typeof DEFAULT_CODE] || "");
    }
  }, [sourceLang]);

  const handleConvert = async () => {
    setIsCompiling(true);
    try {
      if (conversionMode === "gemini") {
        const asm = await convertToAssemblyWithGemini(sourceCode, sourceLang, targetArch);
        setAssemblyCode(asm);
        setCompileResult({ asm, stdout: "", stderr: "", exitCode: 0 });
      } else {
        const result = await convertToAssembly(sourceCode, sourceLang, targetArch);
        setAssemblyCode(result.asm);
        setCompileResult(result);
      }
    } catch (error) {
      setAssemblyCode("; Error: Failed to convert code.\n; " + (error instanceof Error ? error.message : String(error)));
      setCompileResult(null);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleDecompile = async () => {
    if (!assemblyCode.trim()) return;
    setIsDecompiling(true);
    try {
      const highLevel = await convertToHighLevelWithGemini(assemblyCode, sourceLang, targetArch);
      setSourceCode(highLevel);
    } catch (error) {
      console.error("Decompile error:", error);
    } finally {
      setIsDecompiling(false);
    }
  };

  const handleLocalAssemblyRun = async () => {
    if (!sourceCode.trim()) return;
    setIsCompiling(true);
    try {
      // Always use Godbolt for local run if possible to get better ASM, 
      // but if offline, we'd need a fallback. For now, just convert and open debugger.
      let result;
      if (conversionMode === "gemini") {
        const asm = await convertToAssemblyWithGemini(sourceCode, sourceLang, targetArch);
        result = { asm, stdout: "", stderr: "", exitCode: 0 };
      } else {
        result = await convertToAssembly(sourceCode, sourceLang, targetArch);
      }
      setAssemblyCode(result.asm);
      setCompileResult(result);
      setActiveTool("debugger");
    } catch (error) {
      console.error("Local run error:", error);
    } finally {
      setIsCompiling(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(assemblyCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <nav className="h-16 border-b border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-lg blur opacity-40 group-hover:opacity-70 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center border border-white/20">
              <Cpu className="text-brand-primary w-6 h-6" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tighter glow-text">POLYGLOT<span className="text-brand-primary">.ASM</span></h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] h-4 border-brand-primary text-brand-primary px-1.5 py-0 bg-brand-primary/10">v1.0.0</Badge>
              <span className="text-[10px] text-zinc-300 font-mono uppercase tracking-widest flex items-center gap-1">
                {isOnline ? (
                  <><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> AI-Engine Active</>
                ) : (
                  <><div className="w-1.5 h-1.5 rounded-full bg-red-500" /> Offline Mode (Emulator Only)</>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="text-zinc-300 hover:text-white hover:bg-white/10 hidden sm:flex">
            <Github className="w-4 h-4 mr-2" />
            Repository
          </Button>
          <div className="h-4 w-px bg-white/20 hidden sm:block mx-2" />
          <Button className="bg-brand-primary text-black hover:bg-brand-primary/90 font-bold shadow-[0_0_25px_rgba(0,255,157,0.3)]">
            <Download className="w-4 h-4 mr-2" />
            Export Project
          </Button>
        </div>
      </nav>

      {/* Main Workspace */}
      <main className="flex-1 p-6 space-y-8 max-w-[1600px] mx-auto w-full">
        
        {/* Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[600px]">
          {/* Input Card */}
        <Card className="glass-panel flex flex-col overflow-hidden group">
          <CardHeader className="p-4 border-b border-white/5 flex flex-row items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-primary/20 rounded-md border border-brand-primary/30">
                <Code2 className="w-4 h-4 text-brand-primary" />
              </div>
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-zinc-100">Source Editor</CardTitle>
            </div>
            <Select value={sourceLang} onValueChange={setSourceLang}>
              <SelectTrigger className="w-36 h-9 bg-black/80 border-white/30 text-xs font-bold text-white hover:border-brand-primary transition-colors">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-white/30">
                {SOURCE_LANGUAGES.map(lang => (
                  <SelectItem key={lang.id} value={lang.id} className="text-xs text-white focus:bg-brand-primary/20 focus:text-brand-primary">
                    <span className={cn("mr-2 font-bold", lang.color)}>{lang.id.toUpperCase()}</span>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="p-0 flex-1 relative">
            <Textarea 
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              className="w-full h-full resize-none bg-transparent border-none focus-visible:ring-0 font-mono text-sm p-8 text-zinc-100 leading-relaxed placeholder:text-zinc-500"
              placeholder="// Paste your high-level code here..."
            />
            <div className="absolute bottom-6 right-6 flex items-center gap-3">
              <Select value={conversionMode} onValueChange={(v: any) => setConversionMode(v)}>
                <SelectTrigger className="w-32 h-12 bg-black/40 border-white/10 text-[10px] font-bold uppercase skew-x-[-12deg]">
                  <div className="skew-x-[12deg]">
                    <SelectValue placeholder="Mode" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-white/10 text-white">
                  <SelectItem value="godbolt" className="text-[10px] uppercase font-bold focus:bg-brand-primary focus:text-black cursor-pointer">Godbolt (Fast)</SelectItem>
                  <SelectItem value="gemini" className="text-[10px] uppercase font-bold focus:bg-brand-primary focus:text-black cursor-pointer">Gemini (AI)</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleLocalAssemblyRun}
                disabled={isCompiling}
                className="border-brand-primary/30 text-brand-primary hover:bg-brand-primary/10 h-12 px-6 font-bold skew-x-[-12deg]"
              >
                <div className="skew-x-[12deg] flex items-center">
                  {isCompiling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 mr-2" />} LOCAL RUN
                </div>
              </Button>
              <div className="text-[10px] text-zinc-400 font-mono hidden sm:block">
                {sourceCode.length} chars | {sourceCode.split('\n').length} lines
              </div>
              <Button 
                onClick={handleConvert} 
                disabled={isCompiling || !sourceCode.trim()}
                className="cyber-button bg-brand-primary text-black hover:bg-brand-primary/90 font-black px-8 h-12 rounded-none skew-x-[-12deg] transition-transform active:scale-95 shadow-[0_0_20px_rgba(0,255,157,0.2)]"
              >
                <div className="skew-x-[12deg] flex items-center">
                  {isCompiling ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      PROCESSING
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2 fill-current" />
                      COMPILE
                    </>
                  )}
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Output Card */}
        <Card className="glass-panel flex flex-col overflow-hidden">
          <CardHeader className="p-4 border-b border-white/5 flex flex-row items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-secondary/20 rounded-md border border-brand-secondary/30">
                <Terminal className="w-4 h-4 text-brand-secondary" />
              </div>
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-zinc-100">Assembly Output</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleDecompile}
                disabled={isDecompiling || !assemblyCode}
                className="border-brand-secondary/30 text-brand-secondary hover:bg-brand-secondary/10 h-8 px-4 font-bold"
              >
                {isDecompiling ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : <RefreshCw className="w-3 h-3 mr-2" />} DECOMPILE
              </Button>
              {compileResult && (compileResult.stdout || compileResult.stderr) && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setActiveTool("debugger")}
                  className="border-brand-primary/30 text-brand-primary hover:bg-brand-primary/10 h-8 px-4 font-bold"
                >
                  <Play className="w-3 h-3 mr-2" /> REAL RUN
                </Button>
              )}
              <Select value={targetArch} onValueChange={setTargetArch}>
                <SelectTrigger className="w-44 h-9 bg-black/80 border-white/30 text-xs font-bold text-white hover:border-brand-secondary transition-colors">
                  <SelectValue placeholder="Architecture" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-white/30">
                  {TARGET_ARCHITECTURES.map(arch => (
                    <SelectItem key={arch.id} value={arch.id} className="text-xs text-white focus:bg-brand-secondary/20 focus:text-brand-secondary">
                      {arch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 text-zinc-200 hover:text-white hover:bg-white/20 border border-white/20"
                onClick={copyToClipboard}
                disabled={!assemblyCode}
              >
                {copied ? <Check className="w-4 h-4 text-brand-primary" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 bg-black/40 relative">
            <ScrollArea className="h-full w-full">
              <div className="p-8 font-mono text-sm leading-relaxed">
                <AnimatePresence mode="wait">
                  {isCompiling ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      {[...Array(8)].map((_, i) => (
                        <div 
                          key={i} 
                          className="h-4 bg-white/5 rounded animate-pulse" 
                          style={{ width: `${Math.random() * 40 + 40}%`, animationDelay: `${i * 100}ms` }} 
                        />
                      ))}
                    </motion.div>
                  ) : assemblyCode ? (
                    <motion.pre 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-brand-secondary/90 selection:bg-brand-secondary/20"
                    >
                      <code>{assemblyCode}</code>
                    </motion.pre>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-400 py-20">
                      <Layers className="w-16 h-16 mb-4 opacity-40" />
                      <p className="text-xs font-bold uppercase tracking-widest opacity-80">Waiting for compilation...</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </ScrollArea>
            
            {/* Status Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-black/90 border-t border-white/20 px-4 flex items-center justify-between text-[10px] font-mono text-zinc-200">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse shadow-[0_0_8px_#00ff9d]" />
                  READY
                </span>
                <span>ARCH: {targetArch.toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="hover:text-brand-primary cursor-pointer flex items-center gap-1 transition-colors font-bold">
                  <Share2 className="w-3 h-3" /> SHARE
                </span>
                <span>UTF-8</span>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>

        {/* Architecture Toolbox Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 px-2">
            <div className="p-2 bg-brand-primary/20 rounded-md border border-brand-primary/30">
              <Wrench className="w-4 h-4 text-brand-primary" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Architecture Toolbox</h2>
              <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">Resources for {targetArch.toUpperCase()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AnimatePresence mode="wait">
              {ARCH_RESOURCES[targetArch]?.map((resource, idx) => (
                <motion.button
                  key={`${targetArch}-${resource.title}`}
                  onClick={() => setActiveTool(resource.id)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-panel p-4 flex flex-col gap-3 hover:border-brand-primary/50 transition-all group relative overflow-hidden text-left"
                >
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-opacity">
                    <resource.icon className="w-12 h-12" />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[9px] border-white/10 text-zinc-400 px-1.5 py-0 uppercase">
                      {resource.type}
                    </Badge>
                    <Maximize2 className="w-3 h-3 text-zinc-500 group-hover:text-brand-primary transition-colors" />
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-zinc-100 group-hover:text-brand-primary transition-colors">{resource.title}</h3>
                    <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">{resource.description}</p>
                  </div>
                  
                  <div className="mt-auto pt-2 flex items-center gap-2 text-[9px] font-bold text-brand-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>OPEN INTEGRATED TOOL</span>
                    <div className="h-px flex-1 bg-brand-primary/30" />
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Integrated Tool Overlay */}
        <AnimatePresence>
          {activeTool && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="glass-panel w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
              >
                <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02] shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-brand-primary/20 rounded-md">
                      <Wrench className="w-4 h-4 text-brand-primary" />
                    </div>
                    <div>
                      <h2 className="text-sm font-black uppercase tracking-widest text-white">
                        {activeTool.toUpperCase()} TOOL
                      </h2>
                      <p className="text-[10px] text-zinc-500 font-mono">INTEGRATED ARCHITECTURE COMPONENT</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setActiveTool(null)} className="hover:bg-white/10 text-zinc-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                
                <div className="flex-1 overflow-hidden flex flex-col">
                  <ScrollArea className="flex-1 overflow-auto">
                    <div className="min-w-full p-1">
                      {activeTool === "decoder" && <InstructionDecoder arch={targetArch} />}
                      {activeTool === "local-run" && <LocalRunner code={sourceCode} lang={sourceLang} />}
                      {activeTool === "reference" && <GreenCardReference arch={targetArch} />}
                      {activeTool === "logisim" && <LogicSimulator />}
                      {activeTool === "debugger" && <CyberDebugger arch={targetArch} code={assemblyCode} result={compileResult || undefined} />}
                      {activeTool === "ultra_datapath" && <UltraDatapath arch={targetArch} />}
                      {activeTool === "datapath" && <DatapathVisualizer arch={targetArch} />}
                      {activeTool === "stack" && (
                        <div className="p-8 space-y-6">
                          <div className="flex items-center gap-4 p-4 bg-brand-primary/5 border border-brand-primary/20 rounded-lg">
                            <Layers className="w-8 h-8 text-brand-primary" />
                            <div>
                              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Stack Visualizer</h3>
                              <p className="text-xs text-zinc-400">Tracking Stack Frames for {targetArch.toUpperCase()}</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-2">
                            {[...Array(10)].map((_, i) => (
                              <div key={i} className="flex items-center gap-4 p-3 bg-white/[0.02] border border-white/5 rounded font-mono text-xs group hover:border-brand-primary/30 transition-colors">
                                <span className="text-zinc-600">0x{(0xFFFF - i * 8).toString(16).toUpperCase()}</span>
                                <div className="h-px flex-1 bg-white/5" />
                                <span className="text-brand-primary">0x00000000</span>
                                <span className="text-[9px] text-zinc-500 uppercase">{i === 0 ? "[TOP / SP]" : i === 4 ? "[BP / FP]" : ""}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {activeTool === "pipeline" && (
                        <div className="p-8 space-y-8">
                          <div className="flex items-center gap-4 p-4 bg-brand-secondary/5 border border-brand-secondary/20 rounded-lg">
                            <Activity className="w-8 h-8 text-brand-secondary" />
                            <div>
                              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Pipeline Simulator</h3>
                              <p className="text-xs text-zinc-400">5-Stage Execution Visualizer</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-4 justify-center">
                            {["IF (Fetch)", "ID (Decode)", "EX (Execute)", "MEM (Memory)", "WB (Writeback)"].map((stage, i) => (
                              <div key={i} className="flex flex-col items-center gap-4">
                                <div className={cn("w-32 h-32 rounded-lg border-2 flex flex-col items-center justify-center p-4 text-center transition-all", i === 2 ? "bg-brand-primary/10 border-brand-primary shadow-[0_0_20px_rgba(0,255,157,0.2)]" : "bg-zinc-900 border-zinc-800")}>
                                  <span className="text-[10px] font-black text-zinc-500 mb-2">{stage.split(" ")[0]}</span>
                                  <span className="text-[9px] text-zinc-300 leading-tight">{stage.split(" ")[1]}</span>
                                  {i === 2 && <div className="mt-2 text-[8px] text-brand-primary animate-pulse">ACTIVE</div>}
                                </div>
                                {i < 4 && <ArrowRight className="w-4 h-4 text-zinc-700" />}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {activeTool === "cache" && (
                        <div className="p-8 space-y-6">
                          <div className="flex items-center gap-4 p-4 bg-brand-accent/5 border border-brand-accent/20 rounded-lg">
                            <CpuIcon className="w-8 h-8 text-brand-accent" />
                            <div>
                              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Cache Simulator</h3>
                              <p className="text-xs text-zinc-400">L1 Instruction & Data Cache Tracking</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-6">
                            <div className="glass-panel p-6 space-y-4">
                              <h4 className="text-[10px] font-black text-brand-primary uppercase">L1 Instruction Cache</h4>
                              <div className="grid grid-cols-4 gap-1">
                                {[...Array(16)].map((_, i) => (
                                  <div key={i} className={cn("h-4 rounded-sm", Math.random() > 0.3 ? "bg-brand-primary/40" : "bg-zinc-800")} />
                                ))}
                              </div>
                              <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                                <span>Hits: 1,242</span>
                                <span>Misses: 42</span>
                              </div>
                            </div>
                            <div className="glass-panel p-6 space-y-4">
                              <h4 className="text-[10px] font-black text-brand-secondary uppercase">L1 Data Cache</h4>
                              <div className="grid grid-cols-4 gap-1">
                                {[...Array(16)].map((_, i) => (
                                  <div key={i} className={cn("h-4 rounded-sm", Math.random() > 0.5 ? "bg-brand-secondary/40" : "bg-zinc-800")} />
                                ))}
                              </div>
                              <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                                <span>Hits: 856</span>
                                <span>Misses: 128</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      {activeTool === "manual" && (
                        <div className="p-8 space-y-6">
                          <div className="flex items-center gap-4 p-4 bg-brand-primary/5 border border-brand-primary/20 rounded-lg">
                            <Book className="w-8 h-8 text-brand-primary" />
                            <div>
                              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Integrated Technical Manual</h3>
                              <p className="text-xs text-zinc-400">Architecture: {targetArch.toUpperCase()}</p>
                            </div>
                          </div>
                          <div className="space-y-4 text-zinc-300 text-xs leading-relaxed font-mono">
                            <p className="text-brand-primary font-bold underline">1. ARCHITECTURE OVERVIEW</p>
                            <p>The {targetArch.toUpperCase()} architecture is designed for high-performance computing. It features a rich instruction set and multiple privilege levels.</p>
                            <p className="text-brand-primary font-bold underline">2. REGISTER SET</p>
                            <p>Standard registers include General Purpose Registers (GPRs), Program Counter (PC), and Status Registers.</p>
                            <div className="p-4 bg-black/40 border border-white/5 rounded">
                              <p className="text-zinc-500 italic">// Documentation content is dynamically generated based on architecture selection.</p>
                            </div>
                          </div>
                        </div>
                      )}
                      {activeTool === "abi" && (
                        <div className="p-8 space-y-6">
                          <div className="flex items-center gap-4 p-4 bg-brand-secondary/5 border border-brand-secondary/20 rounded-lg">
                            <BookOpen className="w-8 h-8 text-brand-secondary" />
                            <div>
                              <h3 className="text-sm font-bold text-white uppercase tracking-widest">ABI & Calling Conventions</h3>
                              <p className="text-xs text-zinc-400">Target: {targetArch.toUpperCase()}</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="glass-panel p-4 space-y-3">
                              <p className="text-[10px] font-bold text-brand-secondary uppercase">Parameter Passing</p>
                              <p className="text-xs text-zinc-400">First 6 arguments are passed in registers (RDI, RSI, RDX, RCX, R8, R9). Additional arguments are passed on the stack.</p>
                            </div>
                            <div className="glass-panel p-4 space-y-3">
                              <p className="text-[10px] font-bold text-brand-secondary uppercase">Stack Frame</p>
                              <p className="text-xs text-zinc-400">The stack grows downwards. The stack pointer (RSP) must be 16-byte aligned before a function call.</p>
                            </div>
                          </div>
                        </div>
                      )}
                      {activeTool === "optimization" && (
                        <div className="p-8 space-y-6">
                          <div className="flex items-center gap-4 p-4 bg-brand-accent/5 border border-brand-accent/20 rounded-lg">
                            <Activity className="w-8 h-8 text-brand-accent" />
                            <div>
                              <h3 className="text-sm font-bold text-white uppercase tracking-widest">Optimization Guide</h3>
                              <p className="text-xs text-zinc-400">Target: {targetArch.toUpperCase()}</p>
                            </div>
                          </div>
                          <div className="space-y-4 text-zinc-300 text-xs leading-relaxed font-mono">
                            <p className="text-brand-primary font-bold underline">Performance Tuning Tips</p>
                            <ul className="list-disc list-inside space-y-2">
                              <li>Minimize memory accesses by keeping data in registers.</li>
                              <li>Use SIMD instructions for parallel data processing.</li>
                              <li>Align data on natural boundaries to avoid penalty.</li>
                              <li>Avoid branch mispredictions by using conditional moves.</li>
                            </ul>
                          </div>
                        </div>
                      )}
                      {activeTool === "visualizer" && (
                        <div className="p-8 text-center space-y-4">
                          <Activity className="w-16 h-16 mx-auto text-brand-secondary opacity-20" />
                          <p className="text-sm text-zinc-400 font-mono">Register Visualizer for {targetArch.toUpperCase()} is initializing...</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>

                <div className="p-3 border-t border-white/10 bg-black/40 flex justify-end">
                  <Button onClick={() => setActiveTool(null)} className="bg-zinc-800 text-white hover:bg-zinc-700 h-8 text-xs font-bold px-6">
                    CLOSE TOOL
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Features */}
      <footer className="p-6 border-t border-white/5 bg-black/20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
              <Zap className="w-5 h-5 text-brand-primary" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-200 mb-1">Neural Translation</h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Advanced LLM-based translation that understands high-level intent and maps it to efficient machine instructions.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
              <Settings2 className="w-5 h-5 text-brand-secondary" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-200 mb-1">Architecture Agnostic</h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Seamlessly switch between CISC, RISC, and stack-based architectures without changing your source logic.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-white/10">
              <Info className="w-5 h-5 text-brand-accent" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-200 mb-1">Local Deployment</h3>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Download the full source code and run it locally. No external dependencies required beyond Node.js.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}


