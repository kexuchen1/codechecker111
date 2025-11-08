const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

console.log('Starting Network Toolbox Server...');

// Get project root and public directory paths
const rootDir = __dirname;
const publicDir = path.join(rootDir, 'public');

console.log('Project root directory:', rootDir);
console.log('Static files directory:', publicDir);

// Check if necessary directories and files exist
if (!fs.existsSync(publicDir)) {
    console.log('Creating public directory...');
    fs.mkdirSync(publicDir);
}

// Create server
const server = http.createServer((req, res) => {
    console.log('Received request:', req.method, req.url);
    
    // Handle API requests
    if (req.url.startsWith('/api/')) {
        handleApiRequest(req, res);
        return;
    }
    
    // Handle static file requests
    handleStaticFile(req, res);
});

// Handle API requests
function handleApiRequest(req, res) {
    const url = require('url').parse(req.url, true);
    
    if (url.pathname === '/api/ping' && req.method === 'GET') {
        const host = url.query.host || 'google.com';
        
        console.log('Executing Ping:', host);
        const command = process.platform === 'win32' 
            ? `ping -n 4 ${host}`
            : `ping -c 4 ${host}`;
            
        exec(command, (error, stdout, stderr) => {
            res.writeHead(200, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            });
            
            if (error) {
                console.log('Ping error:', error.message);
                res.end(JSON.stringify({ 
                    success: false, 
                    output: '', 
                    error: `Cannot ping ${host}` 
                }));
            } else {
                console.log('Ping successful');
                res.end(JSON.stringify({ 
                    success: true, 
                    output: stdout, 
                    error: null 
                }));
            }
        });
    }
    else if (url.pathname === '/api/traceroute' && req.method === 'GET') {
        const host = url.query.host || 'github.com';
        
        console.log('Executing Traceroute:', host);
        const command = process.platform === 'win32' 
            ? `tracert ${host}`
            : `traceroute ${host}`;
            
        exec(command, (error, stdout, stderr) => {
            res.writeHead(200, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            });
            
            if (error) {
                console.log('Traceroute error:', error.message);
                res.end(JSON.stringify({ 
                    success: false, 
                    output: '', 
                    error: `Cannot trace route to ${host}` 
                }));
            } else {
                console.log('Traceroute successful');
                res.end(JSON.stringify({ 
                    success: true, 
                    output: stdout, 
                    error: null 
                }));
            }
        });
    }
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'API endpoint does not exist' }));
    }
}

// Handle static file requests
function handleStaticFile(req, res) {
    let filePath = req.url;
    
    // Default file
    if (filePath === '/') {
        filePath = '/index.html';
    }
    
    // Full file path
    const fullPath = path.join(publicDir, filePath);
    
    console.log('Trying to access file:', fullPath);
    
    // Security check: ensure the requested file is inside the public directory
    if (!fullPath.startsWith(publicDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }
    
    // Set Content-Type
    const ext = path.extname(fullPath);
    const contentTypes = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.ico': 'image/x-icon'
    };
    
    const contentType = contentTypes[ext] || 'text/plain';
    
    // Read file
    fs.readFile(fullPath, (error, content) => {
        if (error) {
            console.log('File read error:', error.message);
            
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end('File not found: ' + filePath);
            } else {
                res.writeHead(500);
                res.end('Server error: ' + error.code);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
}

// Start server
const PORT = 3000;
server.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('Network Toolbox Server is running!');
    console.log('Access URL: http://localhost:' + PORT);
    console.log('Project root directory:', rootDir);
    console.log('Static files directory:', publicDir);
    console.log('='.repeat(50));
    
    // Check if key files exist
    const checkFiles = ['index.html', 'style.css', 'script.js'];
    checkFiles.forEach(file => {
        const filePath = path.join(publicDir, file);
        if (fs.existsSync(filePath)) {
            console.log('✓', file, 'exists');
        } else {
            console.log('✗', file, 'does not exist - need to create');
        }
    });
});
