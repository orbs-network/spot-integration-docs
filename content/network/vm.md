---
navTitle: Orbs VM
description: "Package a service as a Docker image that the Orbs validators keep running"
section: network
group: Execution services
order: 70
updated: 2026-12-30
---

# Orbs VM

Orbs VM runs Docker services on the Orbs validators, all the time and in any language. It works like AWS EC2, but independent validators run your service instead of one company. It is more flexible than [Orbs Lambda](/network/lambda), and harder to use.

:::callout{type="warning" title="Talk to Orbs first"}
You can't deploy a service by yourself: the deployment repository is private. Contact the Orbs team in the [Telegram support group](https://t.me/dTWAPSupportGroup) before you build, to check that new services are being accepted and to agree an ID and a deployment process.
:::

## When to use it

Use Orbs VM when a service has to run all the time or needs something outside JavaScript. It has no triggers, so the service itself watches for events, for example by reading each new block. For anything that can run on a schedule or an event, start with Orbs Lambda.

## Build the image

You need Docker, Git and an account with a public Docker registry, such as Docker Hub.

1. **Build** the service as one Docker image, ideally on the official Alpine Linux image.
2. **Test** it on your own machine.
3. **Push** the image to a public registry.
4. **Deploy** it with the Orbs team.
5. **Watch** it on the [network status page](https://status.orbs.network).

The image needs:

- `/opt/orbs` as its working directory
- an executable entry point at `/opt/orbs/service`; without it, the container doesn't start
- a Docker health check
- a status file at `/opt/orbs/status/status.json`

This example builds a Node.js service:

```docker title="Dockerfile"
FROM node:16-alpine

# standard working directory
WORKDIR /opt/orbs

# install your app
COPY package*.json ./
RUN npm install
COPY dist ./dist
CMD [ "npm", "start" ]

# install healthcheck based on status.json
COPY --chmod=755 ./healthcheck.sh ./
COPY ./healthcheck.js ./
HEALTHCHECK CMD /opt/orbs/healthcheck.sh

# install entry point executable
COPY --chmod=755 ./entrypoint.sh /opt/orbs/service
```

```bash title="entrypoint.sh"
#!/bin/sh
npm start
```

Node.js 16 no longer gets security updates, so use a current version for a new service.

## Add a health check

Docker runs the health check about every 30 seconds. Exit code 0 means healthy. Three failures in a row restart the container, and an image that never becomes healthy might not be run at all.

In this example, `healthcheck.sh` is a shell script like the one above that runs `node ./healthcheck.js`. The check fails when `status.json` is more than 5 minutes old:

```javascript title="healthcheck.js"
const fs = require('fs');

try {
  // read json file to JS Object
  const status = JSON.parse(fs.readFileSync('./status/status.json').toString());

  // check how many seconds ago since the file was written
  const updatedAgoSeconds = (new Date().getTime() - new Date(status.Timestamp).getTime()) / 1000;

  // return error in case it hasn't been written in the last 5 minutes
  if (updatedAgoSeconds > 5 * 60) {
    console.log(`Timestamp was not updated in status.json for ${updatedAgoSeconds} seconds.`);
    process.exit(128);
  }
} catch (err) {
  // exception throws in the following cases:
  // - status/status.json does not exist
  // - status/status.json does not follow expected json format
  console.log(err.stack);
  process.exit(0); // don't restart in this case, maybe service isn't ready
}
// all good
process.exit(0);
```

## Report status

The service writes `./status/status.json` at least every 5 minutes, and no more than every 30 seconds. Anyone can read it on the network status page.

```json title="status/status.json"
{
  "Error": "Ether balance is running low, current value 0.123 ETH",
  "Status": "EthSyncStatus = operational, VcSyncStatus = in-sync, EtherBalance = 0.123 ETH",
  "Timestamp": "2020-03-19T11:50:21.0846185Z",
  "Payload": {
    "Version": {
      "Semantic": "v1.3.1"
    },
    "CustomFieldsGoHere": 17,
    "MoreCustomFields": "any data type"
  },
  "Config": {
    "InputArg1": "value1",
    "InputArg2": "value2"
  }
}
```

| Field | Meaning |
| --- | --- |
| `Error` | Include it only while there is an error. The service then shows yellow on the status page. |
| `Status` | Required. A short sentence with the main metrics. |
| `Timestamp` | When the file was last updated, in ISO format. |
| `Payload.Version.Semantic` | The version that is running, to spot nodes that didn't upgrade. |
| `Config` | The input arguments at startup, for debugging. |

## Know the limits

| Item | Limit |
| --- | --- |
| Processor | `x86_64`, so build the `amd64` version of the image. |
| Memory | 500 MB. Use it as a cache only, because the service can restart at any time. |
| Disk | Up to 1 GB per node. Validators can change, so copy important data to other nodes or to decentralized storage. |
| CPU | Meant for network calls, not heavy computing. Using over 20% of an average cloud core for long periods can stop the service. |
| Ports | The container can listen and make outgoing requests. Ports are set when it is deployed. |
| Secrets | Code, data and logs are public. Never store or print secrets. |

## Next steps

:::cards
- [Execution services](/network/execution-services): compare Orbs VM with Orbs Lambda.
- [Orbs Lambda](/network/lambda): run a function on a trigger.
- [How Orbs L3 works](/network): the validators that run your service.
:::
