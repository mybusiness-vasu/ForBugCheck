# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

### Deploy with Lovable

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

### Deploy with Docker

This project includes Docker support for containerized deployment.

#### Building the Docker Image

```sh
# Build the Docker image
docker build -t lending-v2:latest .

# Or build with a specific tag
docker build -t mybusiness-vasu/lending-v2:v1.0.0 .
```

#### Running the Docker Container

```sh
# Run the container on port 80
docker run -d -p 80:80 --name lending-v2-app lending-v2:latest

# Or run on a different port (e.g., 8080)
docker run -d -p 8080:80 --name lending-v2-app lending-v2:latest

# View running containers
docker ps

# View container logs
docker logs lending-v2-app

# Stop the container
docker stop lending-v2-app

# Remove the container
docker rm lending-v2-app
```

The application will be accessible at `http://localhost` (or `http://localhost:8080` if using port 8080).

#### Pushing to Docker Hub

```sh
# Login to Docker Hub
docker login

# Tag your image with your Docker Hub username
docker tag lending-v2:latest mybusiness-vasu/lending-v2:latest

# Push to Docker Hub
docker push mybusiness-vasu/lending-v2:latest

# Push with multiple tags
docker tag lending-v2:latest mybusiness-vasu/lending-v2:v1.0.0
docker push mybusiness-vasu/lending-v2:v1.0.0
```

#### Pulling and Running from Docker Hub

```sh
# Pull the latest image from Docker Hub
docker pull mybusiness-vasu/lending-v2:latest

# Run the pulled image
docker run -d -p 80:80 --name lending-v2-app mybusiness-vasu/lending-v2:latest
```

#### Automated Docker Hub Publishing

This repository includes a GitHub Actions workflow that automatically builds and pushes Docker images to Docker Hub when:
- Code is pushed to the `main` branch
- A new tag is created (e.g., `v1.0.0`)
- Manually triggered via workflow dispatch

**Setup Instructions:**

1. Go to your repository's Settings → Secrets and variables → Actions
2. Add the following secrets:
   - `DOCKER_USERNAME`: Your Docker Hub username
   - `DOCKER_PASSWORD`: Your Docker Hub password or access token

The workflow will automatically:
- Build multi-platform images (amd64 and arm64)
- Tag images appropriately (latest, version tags, branch names)
- Push to Docker Hub
- Update the Docker Hub repository description

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
