// cspell:ignore devfile devfiles devpod nuget mvnw eclipse esac chatbox
// All content is made up. Devfile fields follow devfile.io schema 2.2; hosts use example.com.
(window.STAGES ||= []).push(() => {
  const MAP = 'docs/dev-pod.md';
  const DEVFILE = 'devfile.yaml';
  const DOTNET = 'scripts/devpod/setup-dotnet.sh';
  const JAVA = 'scripts/devpod/setup-java.sh';
  const PROXY = 'scripts/devpod/proxy.sh';
  const PLUGINS = ['CLI plugins', 'docs/getting-started/methods/cli-plugins.md'];
  const code = (text) => ({ code: text.split('\n').map((t) => ['', t]) });

  return {
    id: 'devpod', label: 'Your dev pod', role: 'Developer', branch: 'main',
    theory: {
      title: 'What survives a rebuild',
      text: [
        'A dev pod gives you a workspace for the orders app with the right tools already in place. Open it in VS Code to get started on #128.',
        'The pod starts from `devfile.yaml` in Git. Its setup scripts prepare the tools. Then you can check for HVE Core in Copilot Chat.',
        'A rebuild replaces the container. Git keeps the setup, reattached volumes keep your files and downloaded packages, and a secret supplies the proxy password. Put tools you need again in the pod setup.',
      ],
      flow: ['`devfile.yaml` in Git', 'Pod starts', 'Setup scripts', 'Chat with HVE Core'],
    },
    links: [['Codespaces and containers', 'docs/getting-started/methods/codespaces.md'], PLUGINS],
    fork: 'The pod file and scripts are made up. HVE Core does not create a pod.',
    files: [DEVFILE, DOTNET, JAVA, PROXY, MAP, 'scripts/devpod/maven-settings.xml', 'src/Orders/Orders.csproj', 'src/Billing/pom.xml', 'README.md'],
    docs: {
      [MAP]: `# Your dev pod
A dev pod is a development workspace that runs on a server. You open it in VS Code.
{where}
## Where things are stored
| What | Where | Available after rebuild |
| Pod definition | \`devfile.yaml\`, in Git | yes |
| Setup scripts | \`scripts/devpod/\`, in Git | yes |
| Your code | \`/projects\` volume | if reattached |
| NuGet and Maven packages | \`nuget\` and \`m2\` volumes | if reattached |
| Proxy password | pod secret, never in Git | yes |
| Anything else you install | the container | **no** |
{/}`,
      [DEVFILE]: code(`schemaVersion: 2.2.0
metadata:
  name: orders
{container}
components:
  - name: tools
    container:
      image: registry.example.com/dev/dotnet-java:1
      memoryLimit: 6Gi
      mountSources: true
      volumeMounts:
        - name: nuget
          path: /home/user/.nuget/packages
        - name: m2
          path: /home/user/.m2
{/}
{volumes}
  - name: nuget
    volume:
      size: 2Gi
  - name: m2
    volume:
      size: 2Gi
{/}
{commands}
commands:
  - id: setup-dotnet
    exec:
      component: tools
      workingDir: \${PROJECT_SOURCE}
      commandLine: bash scripts/devpod/setup-dotnet.sh
  - id: setup-java
    exec:
      component: tools
      workingDir: \${PROJECT_SOURCE}
      commandLine: bash scripts/devpod/setup-java.sh
{/}
{events}
events:
  postStart:
    - setup-dotnet
    - setup-java
{/}`),
      [DOTNET]: code(`#!/usr/bin/env bash
# Safe to run again.
set -euo pipefail
source "$(dirname "$0")/proxy.sh"

{dotnet}
dotnet restore src/Orders/Orders.csproj
dotnet tool restore
dotnet dev-certs https
{/}`),
      [JAVA]: code(`#!/usr/bin/env bash
# Safe to run again.
set -euo pipefail
source "$(dirname "$0")/proxy.sh"

# Maven ignores HTTPS_PROXY, so pass it the settings.
{maven}
mkdir -p "$HOME/.m2"
cp scripts/devpod/maven-settings.xml "$HOME/.m2/settings.xml"
./mvnw -q -f src/Billing/pom.xml dependency:go-offline
{/}`),
      [PROXY]: code(`#!/usr/bin/env bash
# Sourced by the setup scripts. PROXY_USER and PROXY_PASSWORD
# come from a pod secret. Never write them here.
{credentials}
login="\${PROXY_USER}:\${PROXY_PASSWORD}"
export HTTPS_PROXY="http://\${login}@proxy.example.com:8080"
{/}
export HTTP_PROXY="$HTTPS_PROXY"
export NO_PROXY="localhost,127.0.0.1,.example.com"`),
    },
    steps: [
      { title: 'What is stored where', target: 'where', open: MAP,
        text: 'Use the table to see what carries over when the container is rebuilt.',
        more: 'For a tool you need on every rebuild, add it to the container image or a setup script.' },
      { title: 'The container', target: 'container', open: DEVFILE,
        text: 'Look at <code>image</code> for the container’s starting tools and <code>memoryLimit</code> for its memory cap.',
        more: '<code>mountSources</code> connects the project files so you can edit them from inside the container.' },
      { title: 'Package caches', full: true, target: 'volumes', open: DEVFILE,
        text: 'Look for <code>nuget</code> and <code>m2</code>. These volumes store downloaded packages between starts.',
        more: 'A volume stores files separately from the container. Reattach it after a rebuild to reuse those downloads.' },
      { title: 'Commands', target: 'commands', open: DEVFILE,
        text: 'Read each <code>commandLine</code> to see which setup script it runs.',
        more: 'The <code>workingDir</code> is the project folder. Use that folder if you run a script in the pod terminal.' },
      { title: 'Run on start', target: 'events', open: DEVFILE,
        text: 'Look under <code>postStart</code> to see which commands run automatically when the pod starts.',
        more: 'If a setup command fails, run its script in the pod terminal to see the error.' },
      { title: '.NET setup', full: true, target: 'dotnet', open: DOTNET,
        text: 'Look at the <code>dotnet</code> lines for the package restore, tool restore and local HTTPS certificate.',
        more: 'To repeat setup, run <code>bash scripts/devpod/setup-dotnet.sh</code> inside the pod.' },
      { title: 'Java setup', full: true, target: 'maven', open: JAVA,
        text: 'Look at the last lines. The script gives Maven its proxy settings and downloads the packages.',
        more: 'Maven uses <code>maven-settings.xml</code> to read the proxy password from the environment.' },
      { title: 'The proxy', target: 'credentials', open: PROXY,
        text: 'Look for <code>PROXY_USER</code> and <code>PROXY_PASSWORD</code>. The pod reads them from a secret to connect through the proxy.',
        more: 'The proxy routes package downloads. Keep its credentials in the pod secret.' },
      { title: 'Check HVE Core is there', target: 'chatbox', open: MAP, link: PLUGINS, input: '/',
        chat: [['tool', 'Available command<br><code>/hve-core:rpi</code>']],
        text: 'Sign in to GitHub Copilot and set the chat session target to <b>Copilot</b>. Type <code>/</code> and look for <code>/hve-core:rpi</code>.',
        more: 'If the command is missing, run <b>Chat: Open Customizations</b> from the Command Palette, select <b>Browse</b>, then choose <b>Configure Marketplaces</b> → <b>Add Marketplace</b> from the source menu and enter <code>microsoft/hve-core</code>. In <b>Browse</b>, choose the <code>hve-core</code> marketplace, install <code>hve-core</code> and answer the trust prompt. Run <b>Developer: Reload Window</b>, reopen Copilot Chat and type <code>/</code> again.' },
    ],
  };
});
