

//----------------------------------------
// Trainer
//----------------------------------------

function getCypressTopicDetails(topicId){
    const executor = (resolve, reject) => {
        //....
        setTimeout(() => {
            resolve({ topicId, title: 'Sample Topic' }); // Push
        }, 2000);
    };
    const promise = new Promise(executor);
    return promise;
}

function getPlaywrightTopicDetails(topicId){
    const executor = (resolve, reject) => {
        //....
        setTimeout(() => {
            resolve({ topicId, title: 'Sample Topic' });
        }, 2000);
    };
    const promise = new Promise(executor);
    return promise;
}


//----------------------------------------
// Employee
//----------------------------------------

// callback hell example with Promises
// solution using async/await

const employee={
    doLearnFromWebinar:async function(){
        try {
            const topicDetails = await getPlaywrightTopicDetails(1);
            console.log("result-pwPromise-topicDetails", topicDetails);
            const cyTopicDetails = await getCypressTopicDetails(2);
            console.log("result-cyPromise-topicDetails", cyTopicDetails);
        } catch (error) {
            console.error("error-pwPromise", error);
        }
    },
    doWork:function(){
        this.doLearnFromWebinar();
        console.log("Employee with other works if exist")
    } 
}

employee.doWork();