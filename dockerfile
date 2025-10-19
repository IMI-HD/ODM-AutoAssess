# Use a minimal Debian-based image
FROM debian:bookworm-slim

# Install necessary dependencies and OpenJDK 17
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    gnupg \
    ca-certificates \
    unzip \
    openjdk-17-jre \
    lsb-release \
    libx11-6 \
    libxcomposite1 \
    libxrandr2 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libappindicator3-1 \
    libnspr4 \
    libnss3 \
    libgdk-pixbuf2.0-0 \
    libxss1 \
    libgbm1 \
    libasound2 \
    xvfb \
    python3 \
    python3-pip \
    python3-venv \
    redis \
    nano \
    wkhtmltopdf \
    graphviz 

# Install dependencies
RUN apt-get update && apt-get install -y \
    xfonts-75dpi \
    xfonts-base \
    fontconfig \
    libjpeg62-turbo \
    libxrender1 \
    libxext6 \
    curl \
    && rm -rf /var/lib/apt/lists/*

    # Install Redis (as Celery backend)
RUN apt-get update && apt-get install -y redis-server


# Install wkhtmltopdf from Debian repos
#RUN apt-get update && apt-get install -y wkhtmltopdf

# Copy and run ChromeDriver installation script
RUN CHROME_VERSION="133.0.6943.98" && \
    echo "🚀 Downloading Chrome..." && \
    wget -q -O chrome-linux64.zip "https://storage.googleapis.com/chrome-for-testing-public/$CHROME_VERSION/linux64/chrome-linux64.zip" && \
    unzip -q chrome-linux64.zip -d /opt/chrome && \
    rm chrome-linux64.zip && \
    ln -s /opt/chrome/chrome-linux64/chrome /usr/bin/google-chrome && \
    echo "🚀 Downloading ChromeDriver..." && \
    wget -q -O chromedriver-linux64.zip "https://storage.googleapis.com/chrome-for-testing-public/$CHROME_VERSION/linux64/chromedriver-linux64.zip" && \
    unzip -q chromedriver-linux64.zip -d /opt/chromedriver && \
    rm chromedriver-linux64.zip && \
    ln -s /opt/chromedriver/chromedriver-linux64/chromedriver /usr/bin/chromedriver && \
    echo "✅ Installed Versions:" && \
    google-chrome --version && \
    chromedriver --version

# Copy package.json and package-lock.json to install dependencies
COPY package.json package-lock.json ./

# Install Node.js and npm
RUN curl -sL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs \
    && node -v \
    && npm -v
    
# Install Allure via npm (alternative method if needed)
RUN npm install -g allure-commandline

# Set environment variables for Chrome and ChromeDriver
ENV CHROME_BIN="/usr/bin/google-chrome"
ENV CHROME_DRIVER="/usr/local/bin/chromedriver"

# Set Python environment variable for the virtual environment
ENV VIRTUAL_ENV=/app/.venv
ENV PATH="$VIRTUAL_ENV/bin:$PATH"

# Set the working directory
WORKDIR /app

# Copy the application code into the container
COPY . .

# Install Node.js dependencies (from package.json)
RUN npm install

# Install Python dependencies (from requirements.txt)
RUN python3 -m venv .venv \
    && . .venv/bin/activate \
    && pip install --upgrade pip \
    && pip install -r requirements.txt

# Expose the port your app will run on
EXPOSE 5000 

# Start the Flask app
CMD ["sh", "-c", "python3 web_app/wsgi.py & python3 web_app/worker.py"]
