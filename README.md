# CloudVerse – Animated Amazon EC2 Management and Monitoring Simulator

CloudVerse is a frontend-only teaching project. All infrastructure, events and metrics are simulated in browser memory. No credentials, database, AWS calls or charges are involved.

## Run locally

Use Node.js 24 and npm. From the cloudverse directory run

```sh
npm install
npm run dev
```

Open the local URL Vite prints. For a production preview run `npm run build` followed by `npm run preview`. Vite writes static files to dist.

## Demonstration

The page starts with web-server-01 running and a short synthetic metric history. Refresh restores that example. Reset simulation clears the instance, charts and activity log.

1. Reset, then create a named instance. Choose t3.micro, t3.small, t3.medium or t3.large for 1, 2, 4 or 8 GiB of memory. All have two virtual CPUs and a simulated 20 GiB EBS volume in us-east-1.
2. Launch the stopped instance. Watch the rocket, LEDs and packets. Expand the scene with its top-right button.
3. Open Monitoring and simulate load. CPU use and traffic rise for up to 12 seconds. Running samples arrive every two seconds. Memory readings are synthetic. Real EC2 memory monitoring requires a configured CloudWatch Agent.
4. Reboot to cycle connectivity. Stop pauses sampling and retains the chart history. Resize compares configurations and requests a stop when running. Launch again after a resize.
5. Terminate to remove the instance and charts. Activity retains timestamped events until cleared or reset.

Only one instance is modeled. Each lifecycle transition takes four seconds and cancels active load. Follow the moving packets, highlighted components and captions. Replay shows the latest operation over 10.5 seconds without changing the instance. Reduced motion uses discrete steps. Canvas 2D requires no WebGL.

## Working application environment

Open **Environment** on a running instance. Choose a name and theme, deploy v1, then send GET / to view your task board. Add a task and click it to mark it complete. These actions run POST and DELETE requests against the local application. Watch the glowing packet cross the security group and reach the simulated EC2 server and EBS volume.

Try the following experiments during a presentation.

1. Send GET /health for a JSON health response, then GET /missing for a 404 response.
2. Block HTTP and send another request. It stops at the security group. Allow HTTP, stop the service and try again. This time the request reaches the server but the connection is refused.
3. Start the service. Change the theme, deploy v2 and load the board again. Rollback restores the previous release without changing saved tasks.
4. Close Environment, stop and launch the instance, then reopen Environment and request the board. The simulated volume retains the tasks. Termination, reset and page refresh discard the volume.

The browser creates Request and Response objects in memory. The .test address is a label inside the simulator. No network server is started for the task board. The deployment management channel operates independently of the inbound HTTP rule. The request log tracks this environment separately from the synthetic background load shown in Monitoring.

## Presentation and experiments

Select **Run scaling demo** for a guided five-step presentation. It covers normal traffic, a spike, failure of server 01, recovery and scaling in. Pause holds the current demand while servers finish starting. Moving the slider or changing a server switches to manual control. Restart demo returns to the guided sequence.

For a comparison, set demand to 220 requests per second. With scaling off, one server handles 100 and drops 120 each second. With scaling on, three healthy servers share the requests at about 73% utilization. Fail server 01 to demonstrate temporary overload and replacement. Observe the number of dropped requests during the 1.8-second provisioning delay.

The lab operates separately from the main instance. This simplified model uses equal distribution, four slots, a 75% CPU target and a fictional hourly rate of $0.04 per provisioned slot. It excludes network, storage and load balancer costs. These figures are for classroom comparison only.

## Implementation

React and Vite render JSX. Tailwind CSS and custom styles provide responsive layouts, Lucide React supplies icons, Framer Motion handles scroll effects and Recharts draws the metric histories. Plus Jakarta Sans is bundled locally. The simulator hook owns state, validation of operation order and timers. CloudArchitecture draws the scene from that state. Utilities define capacities, action metadata and metric generation.

## Browser checks

Run `node perf-check.mjs` with the dev server running to measure animation frames in Edge. It checks that the diagram pauses behind a dialog and offscreen, then resumes on return.

With Vite running on port 5173 and Microsoft Edge installed, run `node test.mjs`. Playwright exercises operations and captures desktop.png and mobile.png locally. Set URL to override the server address or BROWSER to choose another installed Chromium channel such as chrome.

## Deploy to Vercel

Push the source and lockfile to a Git repository. Import the repository as a Vercel project, selecting cloudverse as the root directory if nested. Choose Vite, use npm install for installation, npm run build for the build and dist for output. Deploy and open the generated URL. No environment variables or server functions are needed.
