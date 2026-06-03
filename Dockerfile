FROM php:8.2-apache

# Install system deps — include nghttp2 (HTTP/2), curl dev headers,
# and zip/gd/icu as before
RUN apt-get update && apt-get install -y \
    libcurl4-openssl-dev \
    libnghttp2-dev \
    libzip-dev \
    libpng-dev \
    libjpeg-dev \
    libfreetype6-dev \
    libicu-dev \
    unzip \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-configure curl \
    && docker-php-ext-install -j$(nproc) \
        curl \
        zip \
        gd \
        pdo_mysql \
        mysqli \
        exif \
        intl \
        bcmath \
    && docker-php-ext-enable opcache \
    && a2enmod rewrite \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Copy custom php.ini settings
COPY php.ini /usr/local/etc/php/conf.d/custom.ini

# Set working directory
WORKDIR /var/www/html

# Copy application code
COPY . /var/www/html/

# Create downloads directory with correct permissions for www-data
RUN mkdir -p /var/www/html/downloads \
    && chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html \
    && chmod -R 777 /var/www/html/downloads

EXPOSE 80

CMD ["sudo apt update && sudo apt install -y php php-cli php-mbstring php-xml php-curl php-zip php-gd php-intl php-bcmath unzip"]
CMD ["php -S 0.0.0.0:80 -t /var/www/html"]