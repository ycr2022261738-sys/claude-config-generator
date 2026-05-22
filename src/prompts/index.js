export const PRESET_QUESTIONS = {
  fullstack: {
    description: 'Full-stack web application with frontend and backend',
    defaultAgents: ['code-reviewer', 'debugger', 'documentation-writer'],
    defaultCommands: ['review', 'test', 'deploy'],
  },
  backend: {
    description: 'Backend API or service',
    defaultAgents: ['code-reviewer', 'debugger', 'db-specialist'],
    defaultCommands: ['review', 'test', 'migrate'],
  },
  cli: {
    description: 'CLI tool or script',
    defaultAgents: ['code-reviewer', 'debugger', 'cli-tester'],
    defaultCommands: ['review', 'test', 'lint'],
  },
};

export const AGENT_CHOICES = [
  { name: 'Code Reviewer', value: 'code-reviewer' },
  { name: 'Debugger', value: 'debugger' },
  { name: 'Documentation Writer', value: 'documentation-writer' },
  { name: 'CLI Tester', value: 'cli-tester' },
  { name: 'DB Specialist', value: 'db-specialist' },
];

export const COMMAND_CHOICES = [
  { name: 'Review (/review)', value: 'review' },
  { name: 'Test (/test)', value: 'test' },
  { name: 'Deploy (/deploy)', value: 'deploy' },
  { name: 'Lint (/lint)', value: 'lint' },
  { name: 'Migrate (/migrate)', value: 'migrate' },
];
