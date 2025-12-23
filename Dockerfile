# All-in-one container with PostgreSQL, Node.js Backend, and Frontend
FROM node:20-bullseye

# Install PostgreSQL and Nginx
RUN apt-get update && apt-get install -y \
    postgresql-13 \
    postgresql-contrib-13 \
    nginx \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --legacy-peer-deps --strict-ssl=false

# Copy all application files
COPY . .

# Build IAM configuration (YAML -> JS)
# Edit config/iam.yaml BEFORE building to customize per-customer
RUN npm run build:iam

# Build the frontend with API URL baked in
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# Copy built frontend to nginx directory
RUN cp -r /app/dist/* /usr/share/nginx/html/

# Copy nginx configuration and remove default site
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN rm -f /etc/nginx/sites-enabled/default

# Initialize PostgreSQL
USER postgres
RUN /etc/init.d/postgresql start && \
    psql --command "CREATE USER microfinance WITH SUPERUSER PASSWORD 'microfinance123';" && \
    createdb -O microfinance microfinance_db && \
    psql --command "ALTER USER postgres WITH PASSWORD 'postgres';"

# Configure PostgreSQL to allow password authentication
USER root
RUN echo "host all all 0.0.0.0/0 md5" >> /etc/postgresql/13/main/pg_hba.conf && \
    echo "local all all md5" >> /etc/postgresql/13/main/pg_hba.conf && \
    echo "listen_addresses='*'" >> /etc/postgresql/13/main/postgresql.conf

# Copy startup script
COPY startup.sh /startup.sh
RUN chmod +x /startup.sh

# Expose ports
EXPOSE 80 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# Start all services
CMD ["/startup.sh"]
