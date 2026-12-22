# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
FROM oven/bun:1.4.5-slim@sha256:b780593f3e10918cbdaec3d5a08d52224b9198069a65eb47812085c2ec007643 AS bun

FROM node:26-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS node

FROM rust:1.100.1-slim-trixie@sha256:bdf548b9314415469f081d13981d641e7720fb716ca288af2006993cdf8fd819 AS dev
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc gcc-mingw-w64-x86-64 git libc6-dev \
    && rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY rust-toolchain.toml /usr/local/share/rust-toolchain/
WORKDIR /usr/local/share/rust-toolchain
RUN rustup toolchain install \
    && ln -s bun /usr/local/bin/bunx \
    && git config --system safe.directory /app \
    && useradd --create-home --uid 1000 dev \
    && install -d "$CARGO_HOME/registry" \
    && chown -R dev:dev "$CARGO_HOME" \
    && install -d -o dev -g dev /app/app/node_modules /cargo-target
ENV CARGO_BUILD_TARGET=x86_64-pc-windows-gnu CARGO_TARGET_DIR=/cargo-target
WORKDIR /app/app
USER dev
ENTRYPOINT ["sh", "-c", "bun install --frozen-lockfile && exec \"$@\"", "--"]
CMD ["bun", "run", "test:watch"]
