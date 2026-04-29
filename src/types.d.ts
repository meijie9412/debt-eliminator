// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare module 'ast-grep' {
  export interface SgNode {
    kind(): string;
    children(): SgNode[];
    text(): string;
    getRoot(): SgNode;
    range?(): { start: number; end: number };
    getFirstMatch?(pattern: string): SgNode | null;
    findAll?(selector: string): SgNode[];
    edit?(replacement: string): void;
    save?(): Promise<void>;
    root?: SgNode;
    [key: string]: any;
  }

  export function parse(code: string, language: string): SgNode;

  export function analyze(
    filePath: string,
    config: { rules: string | string[] }
  ): Promise<{ violations: Array<{ file: string; rule: string; message: string }> }>;

  export const sg: {
    analyze(config: { rules: string | string[] }): Promise<{
      errors: Array<{ file: string; rule: string; message: string }>;
    }>;
    parse(code: string, language: string): SgNode;
  };
}

declare module 'glob' {
  export function glob(pattern: string, options?: { cwd?: string; ignore?: string[]; absolute?: boolean }): Promise<string[]>;
}
