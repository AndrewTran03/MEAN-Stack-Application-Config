# Preferable for Linux and MacOS
# Windows Configuration: https://www.tilburgsciencehub.com/topics/automation/automation-tools/makefiles/make/#installation

include Makefile.tools

CLIENT_DIR := client
SERVER_DIR := server

GITVERSION := .bin/gitversion
NPM_INSTALL := $(if $(CI),npm ci,npm install)

.PHONY: client-npm-setup
client-npm-setup:
	cd $(CLIENT_DIR) && $(NPM_INSTALL)

.PHONY: client-tools
client-tools: .bin/gitversion

.PHONY: client-init
client-init: client-tools client-npm-setup

.PHONY: server-npm-setup
server-npm-setup:
	cd $(SERVER_DIR) && $(NPM_INSTALL)

.PHONY: server-tools
server-tools: .bin/gitversion

.PHONY: server-init
server-init: server-tools server-npm-setup

.PHONY: init
init: client-init server-init

.PHONY: client
client: client-init
	cd $(CLIENT_DIR) && npm start

.PHONY: server
server: server-init
	cd $(SERVER_DIR) && npm run dev

.PHONY: client-build
client-build:
	cd $(CLIENT_DIR) && npm run build

.PHONY: server-build
server-build:
	cd $(SERVER_DIR) && npm run build

.PHONY: build
build: client-build server-build

.PHONY: client-fmt
client-fmt:
	cd $(CLIENT_DIR) && npm run format

.PHONY: server-fmt
server-fmt:
	cd $(SERVER_DIR) && npm run format

.PHONY: fmt
fmt: client-fmt server-fmt

.PHONY: client-fmt-check
client-fmt-check: client-fmt
	@git diff --exit-code $(CLIENT_DIR) || \
		(echo "Error: The Angular + TypeScript client-side code is not properly formatted. Run 'make client-fmt' and commit the changes." && exit 1)

.PHONY: server-fmt-check
server-fmt-check: server-fmt
	@git diff --exit-code $(SERVER_DIR) || \
		(echo "Error: The Node.js/Express.js + TS server-side code is not properly formatted. Run 'make server-fmt' and commit the changes." && exit 1)

.PHONY: fmt-check
fmt-check: client-fmt-check server-fmt-check

.PHONY: client-lint
client-lint:
	cd $(CLIENT_DIR) && npm run lint

.PHONY: server-lint
server-lint:
	cd $(SERVER_DIR) && npm run lint

.PHONY: lint
lint: client-lint server-lint

.PHONY: client-test
client-test:
	cd $(CLIENT_DIR) && npm run test:ci

.PHONY: server-test
server-test:
	cd $(SERVER_DIR) && npm run test:ci

.PHONY: test
test: client-test server-test

.PHONY: client-promote
client-promote: client-tools
	$(GITVERSION) --prefix client-v bump auto

.PHONY: server-promote
server-promote: server-tools
	$(GITVERSION) --prefix server-v bump auto

.PHONY: client-clean
client-clean:
	-rm -rf $(CLIENT_DIR)/dist/
	-rm -rf $(CLIENT_DIR)/.angular/
	-rm -rf $(CLIENT_DIR)/node_modules/

.PHONY: server-clean
server-clean:
	-rm -rf $(SERVER_DIR)/dist/
	-rm -rf $(SERVER_DIR)/node_modules/

.PHONY: top-level-repository-clean
top-level-repository-clean:
	-rm -rf .bin/

.PHONY: clean
clean: top-level-repository-clean client-clean server-clean
