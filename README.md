# CloudVerse | Amazon EC2 Simulator

CloudVerse is an interactive engineering project that shows how a cloud server runs a website, handles traffic and recovers from failure. Amazon Elastic Compute Cloud (EC2) is the AWS service for virtual servers. In this project, an **instance** means one simulated virtual server.

**Everything runs in your browser.** You can practice without an AWS account, credentials or charges. Refreshing the page restores the starting example and erases your changes.

| What you want to learn | Where to start |
| --- | --- |
| Start, resize and monitor a server | [Instance walkthrough](#instance-walkthrough) |
| Deploy a task board and investigate failed requests | [Application environment](#application-environment) |
| See how extra servers handle a traffic spike | [Scaling and failover](#scaling-and-failover) |

## Run CloudVerse locally

Use Node.js 24 with npm. You also need Git if you clone the repository.

**1. Download the project.** Open a terminal and run the following commands. If you already have the files, open the folder containing `package.json` and skip to step 2.

```sh
git clone https://github.com/ganeshp2005/EC2.git
cd EC2
```

**2. Install the dependencies and start the app.**

```sh
npm install
npm run dev
```

**3. Open the Local URL printed by Vite.** It is usually [http://localhost:5173](http://localhost:5173). Keep the terminal open while using the app. Press **Ctrl+C** in that terminal to stop it.

You should see an instance named **web-server-01** with a green **Running** indicator. For a quick demo, open **Monitoring**, select **Simulate load** and watch the CPU and network readings rise.

## Instance walkthrough

The main dashboard manages one instance. Use this sequence to demonstrate its full lifecycle.

| Step | What to do | What to look for |
| --- | --- | --- |
| 1 | Select **Reset simulation** and confirm. | The example instance, metrics and history disappear. |
| 2 | Select **Create**, enter a name and choose **t3.micro**. | Server modules appear. The instance starts in the **Stopped** state. |
| 3 | Select **Launch**. | The LEDs light up, packets move and monitoring begins. |
| 4 | Open **Monitoring** and select **Simulate load**. | CPU use and traffic rise for up to 12 seconds. The charts update every two seconds while running. |
| 5 | Select **Resize**, choose **t3.medium** and confirm **Stop and resize**. | Memory increases from 1 to 4 GiB. Select **Launch** again to use the new capacity. |
| 6 | Select **Reboot**, then try **Stop** after the reboot finishes. | Reboot returns the instance to **Running** automatically. Stop leaves it offline and preserves chart history. |
| 7 | Open **Activity** to review events. When finished, select **Terminate** and confirm. | The instance, its storage and charts disappear. The activity log remains. |

**Presentation tip.** Use **Replay** below the diagram to show the last operation more slowly without repeating it. If you want to try the application environment, do so before terminating the instance.

### Instance sizes

| Type | Virtual CPUs | Memory |
| --- | ---: | ---: |
| t3.micro | 2 | 1 GiB |
| t3.small | 2 | 2 GiB |
| t3.medium | 2 | 4 GiB |
| t3.large | 2 | 8 GiB |

Each instance uses the simulated region `us-east-1` and a 20 GiB Elastic Block Store (EBS) volume. Think of EBS as the server’s disk. It keeps files when the server stops.

The charts use generated data. Monitoring memory on a real EC2 instance requires a configured CloudWatch Agent.

## Application environment

Deploy a small website and find out why a request succeeds or fails.

1. With the instance running, select **Environment**.
2. Enter a task board name, choose a theme and select **Deploy v1**.
3. Choose `GET /` and select **Send request**. A successful request displays **HTTP 200** and your board.
4. Enter a task and select **Add**. Click the task to complete and remove it.

Watch the packet travel from the browser through the **security group** (the network access rules) to the EC2 web service. The service reads or writes the board data on EBS and returns a response.

| Experiment | Expected result |
| --- | --- |
| Send `GET /health`. | The response shows the service status and deployed version. |
| Send `GET /missing`. | The server responds with a 404 because the page does not exist. |
| Select **Block HTTP** and send `GET /`. | The security group stops the request before it reaches the server. |
| Select **Allow HTTP**, then **Stop service** and send `GET /`. | The request reaches EC2, but the service refuses the connection. Select **Start service** to recover. |
| Change the theme, deploy v2 and request the board. Then select **Rollback** and request it again. | The earlier theme returns. Saved tasks remain. |

To demonstrate storage, add a task, close **Environment**, stop the instance and launch it again. Reopen **Environment** and send `GET /` to see the saved task. Terminating the instance, resetting the simulation or refreshing the page deletes the board.

The address `web.cloudverse.test` works only inside the simulator. Requests run in browser memory. The request log shows your actions separately from the generated monitoring data.

## Scaling and failover

Select **Run scaling demo** for a guided presentation. This separate lab shows how a load balancer shares requests among healthy servers and how Auto Scaling adds or removes servers as demand changes. It leaves your main instance unchanged.

For a live comparison, move the traffic slider to **220 requests per second**. This switches the demo to manual control. Wait about two seconds after each change.

| Setting | Healthy servers | Requests handled per second | Requests dropped per second |
| --- | ---: | ---: | ---: |
| Auto Scaling off | 1 | 100 | 120 |
| Auto Scaling on | 3 | 220 | 0 |

With scaling on, select **Fail server 01**. Watch requests drop briefly while a replacement starts. Select **Restart demo** to return to the guided sequence.

The model assumes a maximum of four servers, 100 requests per second per server, a 75% CPU target and a 1.8-second startup delay. The example cost of $0.04 per provisioned server per hour is fictional and excludes storage, networking and load balancing.

## How the project is organized

CloudVerse uses React, JavaScript and Vite. Tailwind CSS and custom CSS style the interface. Canvas 2D draws the architecture, Framer Motion handles transitions, Lucide supplies icons and Recharts plots metrics.

| File | Responsibility |
| --- | --- |
| [App.jsx](src/App.jsx) | Connects the dashboard, controls and monitoring panels. |
| [useEC2Simulator.js](src/hooks/useEC2Simulator.js) | Manages instance state, operation timing, metrics and activity history. |
| [CloudArchitecture.jsx](src/components/CloudArchitecture.jsx) | Animates the diagram and pauses drawing when hidden. |
| [Environment.jsx](src/components/Environment.jsx) | Manages deployments, access rules and the task board. |
| [virtualServer.js](src/utils/virtualServer.js) | Processes simulated requests and stores task data in memory. |
| [ScalingLab.jsx](src/components/ScalingLab.jsx) | Models traffic distribution, server failure and replacement. |

## Run the browser tests

Leave the development server running. Open a second terminal in the project folder. The tests use Playwright with Microsoft Edge by default.

```sh
node test.mjs
node perf-check.mjs
```

The first test checks the instance lifecycle, application environment, scaling demo and mobile layout. The second checks that the canvas pauses behind dialogs and offscreen, then resumes when visible.

If Vite chose a different port or you use an installed copy of Chrome, set the relevant variables before running the tests. For example, in PowerShell you can use the following settings.

```powershell
$env:URL = "http://127.0.0.1:5174"
$env:BROWSER = "chrome"
```

## Build and deploy

To preview the production build locally, run these commands and open the URL printed by Vite.

```sh
npm run build
npm run preview
```

To deploy on Vercel, import the GitHub repository, use the settings below and select **Deploy**.

| Setting | Value |
| --- | --- |
| Root directory | Repository root, where `package.json` is located |
| Framework | Vite |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |

No database, AWS keys or environment variables are needed to host the app.
