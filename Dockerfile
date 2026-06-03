FROM php:8.4-apache

# Install required packages and PHP extensions
RUN apt-get update && apt-get install -y --no-install-recommends \
    libcurl4-openssl-dev \
    libnghttp2-dev \
    libzip-dev \
    libpng-dev \
    libjpeg62-turbo-dev \
    libfreetype6-dev \
    libicu-dev \
    unzip \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" \
        curl \
        zip \
        gd \
        pdo_mysql \
        mysqli \
        exif \
        intl \
        bcmath \
        opcache \
    && a2enmod rewrite headers expires \
    && apt-get purge -y --auto-remove \
    && rm -rf /var/lib/apt/lists/*

# Copy custom PHP configuration
COPY php.ini /usr/local/etc/php/conf.d/custom.ini

# Set working directory
WORKDIR /var/www/html

# Copy application
COPY --chown=www-data:www-data . .

# Create writable directory
RUN mkdir -p /var/www/html/downloads \
    && chmod 775 /var/www/html/downloads

# Optional: Run Apache as non-root where supported
# USER www-data

EXPOSE 80