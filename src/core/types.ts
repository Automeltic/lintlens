export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiKey {
  id: string;
  userId: string;
  keyHash: string;
  label: string;
  expiresAt: Date | null;
  createdAt: Date;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  language: string;
  config: ProjectConfig;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectConfig {
  eslint?: EslintConfig;
  prettier?: PrettierConfig;
  plugins?: string[];
  rules?: Record<string, RuleSeverity>;
}

export interface EslintConfig {
  extends?: string[];
  parser?: string;
  parserOptions?: Record<string, unknown>;
  env?: Record<string, boolean>;
  globals?: Record<string, unknown>;
  rules?: Record<string, unknown>;
}

export interface PrettierConfig {
  semi?: boolean;
  singleQuote?: boolean;
  tabWidth?: number;
  trailingComma?: string;
  printWidth?: number;
}

export interface LintRun {
  id: string;
  projectId: string;
  filePath: string;
  fileHash: string;
  configHash: string;
  status: LintRunStatus;
  startedAt: Date;
  completedAt: Date | null;
  createdAt: Date;
}

export type LintRunStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface LintResult {
  id: string;
  lintRunId: string;
  ruleId: string;
  severity: Severity;
  line: number;
  column: number;
  endLine: number | null;
  endColumn: number | null;
  message: string;
  suggestion: string | null;
  fixCode: string | null;
  source: LintSource;
  createdAt: Date;
}

export type Severity = 'error' | 'warning' | 'info';
export type LintSource = 'eslint' | 'prettier' | 'ml' | 'plugin';

export interface Rule {
  id: string;
  name: string;
  description: string;
  category: RuleCategory;
  defaultSeverity: Severity;
  pluginId: string | null;
}

export type RuleCategory = 'style' | 'bug' | 'anti-pattern' | 'performance' | 'security';

export interface Plugin {
  id: string;
  npmPackageName: string;
  name: string;
  version: string;
  description: string;
  enabled: boolean;
  createdAt: Date;
}

export interface RuleConfig {
  id: string;
  projectId: string;
  ruleId: string;
  severity: Severity | null;
  options: Record<string, unknown>;
}

export interface LintFileInput {
  projectId: string;
  filePath: string;
  content: string;
  language?: string;
}

export interface LintResultPayload {
  runId: string;
  filePath: string;
  results: LintResult[];
  summary: LintSummary;
}

export interface LintSummary {
  total: number;
  errors: number;
  warnings: number;
  infos: number;
}

export interface BatchLintStatus {
  runId: string;
  status: LintRunStatus;
  progress: number;
  totalFiles?: number;
  processedFiles?: number;
}

export interface CreateProjectInput {
  name: string;
  language?: string;
  config?: ProjectConfig;
}

export interface UpdateProjectInput {
  name?: string;
  language?: string;
  config?: ProjectConfig;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface WebSocketMessage {
  type: 'lint_result' | 'error' | 'connected' | 'ping' | 'pong';
  payload: unknown;
}
