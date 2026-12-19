# Classly Student Management

A responsive student-management dashboard for registering students, updating or deleting records, searching by name, email, or course, and reviewing enrollment and course statistics.

## Run locally

The app is static and needs no package installation. Serve the repository with any static web server, or run it in Docker:

```sh
docker build -t student-management-cicd .
docker run --rm -p 8080:80 student-management-cicd
```

Open [http://localhost:8080](http://localhost:8080). Student records are stored in the browser's local storage, so they persist in that browser and are not shared across devices.

## Tests

Requires Node.js 22 or later:

```sh
npm test
```

## Docker Hub CI/CD

The GitHub Actions workflow runs tests and builds the container on pull requests to `main`. On pushes to `main`, it also publishes:

- `apstiyke72/student-management-cicd:latest`
- `apstiyke72/student-management-cicd:sha-<commit>`

Add these repository actions secrets under **Settings → Secrets and variables → Actions**:

- `DOCKERHUB_USERNAME`: your Docker Hub username (`apstiyke72`)
- `DOCKERHUB_TOKEN`: a Docker Hub access token with permission to push images

The app is served by Nginx on container port `80`.
