# Classly Student Management

A responsive student-management dashboard for registering students, updating or deleting records, searching by name, email, or course, and reviewing enrollment and course statistics.

## Run locally

The app is static and needs no package installation. Serve the repository with any static web server, or run it in Docker:

```sh
docker build -t student-management-cicd .
docker run --rm -p 8080:8080 student-management-cicd
```

Open [http://localhost:8080](http://localhost:8080). Student records are stored in the browser's local storage, so they persist in that browser and are not shared across devices.

## Tests

Requires Node.js 22 or later:

```sh
npm test
```

The CI integration test builds and runs the Docker container, then checks the served HTML, CSS, JavaScript, and missing-asset response. Run it locally with a container listening on `127.0.0.1:8080` using `npm run test:integration`. The security job uses Trivy to scan source dependencies, secrets, and configuration for high and critical findings.

## GitHub Actions, Docker Hub, and EC2 deployment

The GitHub Actions workflow runs unit, container integration, and security tests on pull requests and pushes to `main`. Once all checks pass, pushes to `main` publish:

- `apstiyke72/student-management-cicd:latest`
- `apstiyke72/student-management-cicd:sha-<commit>`

The deploy job then connects to the EC2 instance over SSH and runs the image tagged with that commit. Add these repository actions secrets under **Settings → Secrets and variables → Actions**:

- `DOCKERHUB_USERNAME`: your Docker Hub username (`apstiyke72`)
- `DOCKERHUB_TOKEN`: a Docker Hub access token with permission to push images
- `EC2_HOST`: the instance's public DNS name or IP address
- `EC2_USER`: the SSH login for the EC2 AMI (for example, `ubuntu` or `ec2-user`)
- `EC2_SSH_PRIVATE_KEY`: the private key for that instance's SSH key pair
- `EC2_KNOWN_HOSTS`: the verified SSH host-key line for the instance
- `EC2_SSH_PORT`: optional SSH port; defaults to `22`

Before deploying, install Docker on the instance, allow inbound HTTP traffic on port `80`, and allow SSH from the GitHub runner (or use a self-hosted runner in your network). The Docker Hub repository must be public so the instance can pull the image without storing registry credentials on the server. Verify the EC2 host-key fingerprint through a trusted channel before adding its known-hosts line.

`EC2_KNOWN_HOSTS` must contain the complete known-hosts entry for the exact value in `EC2_HOST`, not just the `ssh-ed25519` key. For port `22`, collect it with `ssh-keyscan -H -t ed25519 -p 22 <EC2_HOST>`; for a custom port, use that port in the command. Verify the key's SHA-256 fingerprint against the instance through a trusted channel (for example, AWS Systems Manager) before saving the full output as the secret. The host field in the entry must match `EC2_HOST` (or `[EC2_HOST]:PORT` for a custom port).

The app is served by unprivileged Nginx on container port `8080`; the EC2 deploy maps host port `80` to container port `8080`.
