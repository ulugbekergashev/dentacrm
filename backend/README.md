# DentaCRM Backend

This is the backend server for the DentaCRM application, built with Node.js and Express.

## Setup

1.  Navigate into the `backend` directory:
    ```bash
    cd backend
    ```

2.  Install the dependencies:
    ```bash
    npm install
    ```

3.  **Seed the database:** This command will create a `db.json` file with initial data from the mock files. You only need to run this once.
    ```bash
    npm run seed
    ```

## Running the Server

1.  To start the server, run the following command from within the `backend` directory:
    ```bash
    npm start
    ```

2.  The server will start on `http://localhost:3001`. The frontend is configured to connect to this address.
