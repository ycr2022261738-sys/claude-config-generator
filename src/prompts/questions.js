import path from 'path';

const ALL_AGENTS = [
  { name: 'Code Reviewer', value: 'code-reviewer', checked: true },
  { name: 'Debugger', value: 'debugger', checked: true },
  { name: 'Architect', value: 'architect', checked: true },
  { name: 'Tester', value: 'tester', checked: true },
  { name: 'Frontend Developer', value: 'frontend-developer' },
  { name: 'Backend Developer', value: 'backend-developer' },
  { name: 'UI/UX Designer', value: 'ui-ux-designer' },
  { name: 'DevOps Engineer', value: 'devops-engineer' },
  { name: 'Database Specialist', value: 'database-specialist' },
  { name: 'Project Coordinator', value: 'project-coordinator' },
  { name: 'Documentation Writer', value: 'documentation-writer' },
  { name: 'Embedded Developer', value: 'embedded-developer' },
  { name: 'Mobile Developer', value: 'mobile-developer' },
];

/**
 * Returns the full set of interactive questions for the CLI init prompt.
 * @param {string} [preset] - Optional preset name, 'custom' shows all agents unchecked
 */
export function getQuestions(preset) {
  return [
    {
      type: 'input',
      name: 'projectName',
      message: 'What is the name of your project?',
      default: path.basename(process.cwd()),
      validate: (input) => (input ? true : 'Project name cannot be empty'),
    },
    {
      type: 'list',
      name: 'language',
      message: 'What is the primary language / tech stack?',
      choices: ['JavaScript', 'TypeScript', 'Python', 'Go', 'Rust', 'C', 'C++', 'Java', 'Other'],
    },
    {
      type: 'list',
      name: 'projectType',
      message: 'What type of project is this?',
      choices: [
        { name: 'Fullstack application', value: 'fullstack' },
        { name: 'Backend service / API', value: 'backend' },
        { name: 'CLI tool', value: 'cli-tool' },
        { name: 'Library / Package', value: 'library' },
        { name: 'Web application', value: 'web-app' },
      ],
    },
    {
      type: 'list',
      name: 'defaultModel',
      message: 'Which Claude model do you want as the default?',
      choices: [
        { name: 'Claude Sonnet 4.6 (balanced)', value: 'claude-sonnet-4-6' },
        { name: 'Claude Opus 4.6 (best quality)', value: 'claude-opus-4-6' },
        { name: 'Claude Haiku 4.5 (fast)', value: 'claude-haiku-4-5-20251001' },
      ],
    },
    {
      type: 'checkbox',
      name: 'agents',
      message: 'Which agent modes would you like to include?',
      choices: preset === 'custom'
        ? ALL_AGENTS.map(a => ({ ...a, checked: false }))
        : ALL_AGENTS.filter(a => a.checked !== undefined),
    },
    {
      type: 'checkbox',
      name: 'commands',
      message: 'Which custom commands would you like to set up?',
      choices: [
        { name: 'Review (run code review)', value: 'review', checked: true },
        { name: 'Test (run tests)', value: 'test', checked: true },
        { name: 'Deploy (run deployment)', value: 'deploy', checked: false },
      ],
    },
    {
      type: 'confirm',
      name: 'enableHooks',
      message: 'Would you like to enable hooks?',
      default: true,
    },
    {
      type: 'list',
      name: 'overwrite',
      message: 'How should existing files be handled?',
      choices: [
        { name: 'Ask before overwriting each file', value: 'ask' },
        { name: 'Always overwrite existing files', value: 'yes' },
        { name: 'Never overwrite existing files', value: 'no' },
      ],
      default: 'ask',
    },
  ];
}

/**
 * Returns pre-filled answer overrides for a given preset name.
 *
 * @param {'fullstack'|'backend'|'cli-tool'|'library'|'web-app'} preset
 * @returns {Object} Partial answers object to merge into prompt defaults
 */
export function getPresetQuestions(preset) {
  const presets = {
    fullstack: {
      projectType: 'fullstack',
      agents: ['code-reviewer', 'debugger', 'architect', 'tester'],
      commands: ['review', 'test', 'deploy'],
      enableHooks: true,
    },
    backend: {
      projectType: 'backend',
      agents: ['code-reviewer', 'debugger', 'architect'],
      commands: ['review', 'test', 'deploy'],
      enableHooks: true,
    },
    'cli-tool': {
      projectType: 'cli-tool',
      agents: ['code-reviewer', 'debugger', 'tester'],
      commands: ['review', 'test'],
      enableHooks: false,
    },
    library: {
      projectType: 'library',
      agents: ['code-reviewer', 'debugger', 'tester'],
      commands: ['review', 'test'],
      enableHooks: false,
    },
    'web-app': {
      projectType: 'web-app',
      agents: ['code-reviewer', 'debugger', 'architect'],
      commands: ['review', 'test', 'deploy'],
      enableHooks: true,
    },
  };

  return presets[preset] || {};
}
