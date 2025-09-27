const express = require('express');
const fs = require('fs').promises;
//create an instance of Express module
const app = express()
const port = process.env.PORT || 8000

// makes promise for data; 
function fetchData(){
    return new Promise(resolve =>{
        setTimeout(() => resolve({id: 1, name: 'Beniam'}), 1000);
    });
}

//returns promise; gets data
async function getUserData() {
  console.log('Fetching data...');
  try {
    // await pauses here until fetchData() Promise is resolved
    const userData = await fetchData();
    // runs after the await has completed
    console.log('API call complete! Here is the data:');
    console.log(userData);
    return userData;
  } catch (error) {
    console.error('An error occurred:', error);
    throw error;
  }
}

function simulateDelay(ms){
    return new Promise(resolve => setTimeout(resolve, ms));
}

function login(){
    return simulateDelay(1000).then(() =>{
        console.log("Success");
        return 'User logged in';
    });
}
function render(data){
    return simulateDelay(500).then(()=>{
        console.log("Rendering data: ", data);
        return `Rendered data: ${data.id}, ${data.name} `;
    });
}

// 
// routing 
app.get(`/callback`, (req, res) =>{
    simulateDelay(1000)
    .then(() =>{
        console.log("Callback: login done");
        return simulateDelay(1000);
    })
    .then(() => {
        console.log("Callback: data fetched");
        res.send("Callback flow complete");
    })
    .catch(err =>{
        console.log(err);
        res.status(500).send("Callback error");
    });
});

app.get('/promise', (req, res) =>{
    login()
    .then(() => fetchData())
    .then(data => render(data))
    .then(result => res.send(result))
    .catch(err => {
        console.error(err);
        res.status(500).send("Promise error");
    });
});

app.get('/async', async (req, res) => {
    try{
        await login();
        const data = await fetchData();
        const result = await render(data);
        res.send(result);
    } catch (err) {
        console.error(err);
        res.status(500).send("Asycn error");
    }
});

app.get('/file', async (req, res) =>{
    try{
        const data = await fetchData();
        const content = `User: ${JSON.stringify(data)}\n\n`;
        await fs.writeFile('user.txt',content);

        const fileContent = await fs.readFile('user.txt', 'utf-8');
        res.type('text/plain').send(fileContent);
        // res.send("File written successfully");
    } catch (err) {
        console.error(err);
        res.status(500).send("File read/write error");
    }
});

app.get('/chain', (req, res) => {
    login()
    .then(() => fetchData())
    .then(data => render(data))
    .then(result => res.send(result))
    .catch(err =>{
        console.error(err);
        res.status(500).send("Error in Chain")
    });
});


app.get('/', (req, res) => {
  res.send('Server is running! Try typing one of these in the address bar:  /callback, /promise, /async, /file, or /chain');
});

//start server
app.listen(port, () => {
console.log(`Example app listening on port ${port}`)
})
//after startup fetch data
getUserData();
