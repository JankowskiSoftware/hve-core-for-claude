// cspell:ignore devfile devfiles devpod nuget mvnw eclipse esac
// All content is made up. Devfile fields follow devfile.io schema 2.2; hosts use example.com.
(window.STAGES ||= []).push(() => {
  const MAP = 'docs/dev-pod.md';
  const DEVFILE = 'devfile.yaml';
  const DOTNET = 'scripts/devpod/setup-dotnet.sh';
  const JAVA = 'scripts/devpod/setup-java.sh';
  const PROXY = 'scripts/devpod/proxy.sh';
  const code = (text) => ({ code: text.split('\n').map((t) => ['', t]) });

  return {
    id: 'devpod', label: 'Your dev pod', role: 'Developer', branch: 'main',
    theory: {
      title: 'What survives a rebuild',
      text: ['The pod can be thrown away. What is in **Git**, on a volume, or in a secret comes back.'],
      flow: ['`devfile.yaml` in Git', 'Pod starts', 'Setup scripts', 'Chat with HVE Core'],
    },
    links: [['Codespaces and containers', 'docs/getting-started/methods/codespaces.md'], ['CLI plugins', 'docs/getting-started/methods/cli-plugins.md']],
    fork: 'The pod file and scripts are made up. HVE Core does not create a pod.',
    files: [DEVFILE, DOTNET, JAVA, PROXY, MAP, 'scripts/devpod/maven-settings.xml', 'src/Orders/Orders.csproj', 'src/Billing/pom.xml', 'README.md'],
    docs: {
      [MAP]: `# Your dev pod
A dev pod is your development machine, running in the cluster. You open it in Visual Studio Code.
{where}
## Where things are stored
| What | Where | Survives restart |
| Pod definition | \`devfile.yaml\`, in Git | yes |
| Setup scripts | \`scripts/devpod/\`, in Git | yes |
| Your code | \`/projects\` volume | yes |
| NuGet and Maven packages | \`nuget\` and \`m2\` volumes | yes |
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

dotnet restore src/Orders/Orders.csproj
dotnet tool restore
dotnet dev-certs https`),
      [JAVA]: code(`#!/usr/bin/env bash
# Safe to run again.
set -euo pipefail
source "$(dirname "$0")/proxy.sh"

# Maven ignores HTTPS_PROXY, so pass it the settings.
mkdir -p "$HOME/.m2"
cp scripts/devpod/maven-settings.xml "$HOME/.m2/settings.xml"
./mvnw -q -f src/Billing/pom.xml dependency:go-offline`),
      [PROXY]: code(`#!/usr/bin/env bash
# Sourced by the setup scripts. PROXY_USER and PROXY_PASSWORD
# come from a pod secret. Never write them here.
login="\${PROXY_USER}:\${PROXY_PASSWORD}"
export HTTPS_PROXY="http://\${login}@proxy.example.com:8080"
export HTTP_PROXY="$HTTPS_PROXY"
export NO_PROXY="localhost,127.0.0.1,.example.com"`),
    },
    steps: [
      { title: 'What is stored where', target: 'where', open: MAP,
        text: 'The pod can be thrown away and rebuilt. Only what is in Git, on a volume or in a secret comes back.',
        more: 'Need a new tool for good? Add it to the image or a setup script, not by hand in the terminal.' },
      { title: 'The container', target: 'container', open: DEVFILE,
        text: '<code>devfile.yaml</code> describes the pod. This part picks the image, the memory and what is mounted.',
        more: '<code>mountSources</code> puts your code under <code>/projects</code>.' },
      { title: 'Package caches', full: true, target: 'volumes', open: DEVFILE,
        text: 'Two volumes keep downloaded NuGet and Maven packages, so the next start is faster.',
        more: 'A volume stays across restarts unless it is marked <code>ephemeral</code>.' },
      { title: 'Commands', target: 'commands', open: DEVFILE,
        text: 'Each command is a name for a script. You can also run one yourself.',
        more: 'The script stays in its own file, so it can be reviewed and run outside the devfile.' },
      { title: 'Run on start', target: 'events', open: DEVFILE,
        text: '<code>postStart</code> runs both setup scripts when the pod starts.',
        more: 'A failed start usually means one of these scripts failed. Run it in the terminal to see why.' },
      { title: '.NET setup', full: true, target: 'diff', open: DOTNET,
        text: 'Restores packages and local tools, and creates a development certificate.',
        more: 'Run it again any time: <code>bash scripts/devpod/setup-dotnet.sh</code>.' },
      { title: 'Java setup', full: true, target: 'diff', open: JAVA,
        text: 'Gives Maven its proxy settings, then downloads the dependencies.',
        more: '<code>maven-settings.xml</code> sits next to the script and reads the password from the environment.' },
      { title: 'The proxy', target: 'diff', open: PROXY,
        text: 'The proxy address is in Git. Your user name and password are not: the pod reads them from a secret.',
        more: 'Ask your platform team how to create the secret. Do not paste a password into a file or the chat.' },
    ],
  };
});
