const form = document.getElementById('entry-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInputs = document.querySelectorAll('input[name="type"]');
const entriesList = document.getElementById('entries-list');
const resetButton = document.getElementById('reset-button');
const submitButton = document.getElementById('submit-button');

//summary
const disIncome = document.getElementById('total-income');
const disExpense = document.getElementById('total-expense');
const netBalance = document.getElementById('net-balance');


//arrar to hold all income/expense
let entries = [];
let isEditing = false;
let editId = null;

// Local storage login

function loadEntries() {
    const storedEntries = localStorage.getItem('financialEntries');
    if (storedEntries) {
        entries = JSON.parse(storedEntries);
    }
}

function saveEntries() {
    localStorage.setItem('financialEntries', JSON.stringify(entries))
}

// CRUD
function handleFormSubmit(e) {
    e.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = document.querySelector('input[name="type"]:checked').value;

    if (!description || isNaN(amount) || amount <= 0) {
        alert("Please enter valid description and a valid amount");
        return;//terminate the loop
    }

    if (isEditing) {
        // UPDATE operation
        const entryIndex = entries.findIndex(entry => entry.id === editId)
        /*
        It searches the entries array for an object whose id matches editId, 
        and stores the index of that object in the variable entryIndex.
        */
        if (entryIndex > -1) {
            entries[entryIndex] = {
                id: editId,
                description,
                amount,
                type,
                timestamp: entries[entryIndex].timestamp // Retain the original timestamp
            };
        }
        // change the transaction input into default state
        isEditing = false;
        editId = null;
        submitButton.textContent = "Add Entry";
        // add edit and delete button
        submitButton.classList.remove('btn-edit');
        submitButton.classList.add('btn-add');
    }
    else {
        const newEntry = {
            id: Date.now(),
            description,
            amount,
            type,
            timestamp: new Date().toISOString() //store the date as string in ISO format(go to application and view the format)
        }
        entries.push(newEntry);
    }
    saveEntries();
    updateSummary();
    displayEntries();
    resetForm();


}

function editEntry(id) {
    const entry = entries.find(e => e.id === id);
    if (!entry) return;

    //fill the form with the already entered data
    descriptionInput.value = entry.description;
    amountInput.value = entry.amount;
    document.getElementById(`type-${entry.type}`).checked = true;

    isEditing = true;
    editId = id;

    submitButton.textContent = "Update Entry";
    submitButton.classList.remove('btn-add');
    submitButton.classList.add('btn-edit');

    form.scrollIntoView({ behaviour: 'smooth' });
}

function deleteEntry(id) {
    /*
    confirm() returns:
        true if the user clicks OK
        false if the user clicks Cancel

    If the user cancels:
        !confirm --> becomes true
        The function stops immediately with return
        Nothing gets deleted
    */

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    entries = entries.filter(entry => entry.id !== id);
    // update the entries which keeps every id except the matches

    saveEntries();
    updateSummary();
    displayEntries();
}

function displayEntries(id) {
    entriesList.innerHTML = '';
    const selectedFilter = document.querySelector('input[name="filter"]:checked').value; // all income expense

    //select the entries based on filter
    const filteredEntries = entries.filter(entry => {
        if (selectedFilter === 'all') {
            return true;
        }
        return entry.type === selectedFilter;
    });

    // if no entries in the entrylist
    if (filteredEntries.length === 0) {
        const placeholder = document.createElement('li');
        placeholder.classList.add('placeholder');
        placeholder.textContent = entries.length === 0
            ? "No transactions added yet."
            : "No transactions match the selected filter.";
        entriesList.appendChild(placeholder);
        return;
    }

    //sort the extries based on time(timestamp)

    filteredEntries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    filteredEntries.forEach(entry => {
        const li = document.createElement('li');
        li.classList.add('entry-item', `${entry.type}-entry`);

        const amountDisplay = entry.type === 'income'
            ? `<span class="entry-amount income-text">+$${entry.amount.toFixed(2)}</span>`
            : `<span class="entry-amount expense-text">-$${entry.amount.toFixed(2)}</span>`;

        li.innerHTML = `
            <div class = "entry-details">
                <strong>${entry.description}</strong>
                <small>ID: ${entry.id}</small>
            </div>
            ${amountDisplay}
            <div class = "entry-actions">
                <button class="btn btn-edit" onclick="editEntry(${entry.id})">Edit</button>
                <button class="btn btn-delete" onclick="deleteEntry(${entry.id})">Delete</button>
            </div>
        `;
        entriesList.appendChild(li);
    })

}

function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;
    entries.forEach(entry => {
        if (entry.type === 'income') {
            totalIncome += entry.amount;
        } else if (entry.type === 'expense') {
            totalExpense += entry.amount;
        }

    });
    // Correction:
    const balance = totalIncome - totalExpense;

    disIncome.textContent = `$${totalIncome.toFixed(2)}`;
    disExpense.textContent = `$${totalExpense.toFixed(2)}`;
    netBalance.textContent = `$${balance.toFixed(2)}`;

    // set color on net balance
    netBalance.className = ''; // Clear existing classes
    if (balance > 0) { // Check the numerical 'balance' variable
        netBalance.classList.add('income-text');
    } else if (balance < 0) { // Check the numerical 'balance' variable
        netBalance.classList.add('expense-text');
    }
}

function resetForm() {
    descriptionInput.value = '';
    amountInput.value = '';
    document.getElementById('type-income').checked = true;
    isEditing = false;
    editId = null;
    submitButton.innerHTML = '<i class="fa-solid fa-plus"></i> Add Entry';
    submitButton.classList.remove('btn-edit');
    submitButton.classList.add('btn-add');
}

form.addEventListener('submit', handleFormSubmit);
resetButton.addEventListener('click', resetForm);

document.addEventListener('DOMContentLoaded', () => {
    loadEntries();
    updateSummary();
    displayEntries();
});