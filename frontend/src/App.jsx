import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = "http://localhost:5000/api";

export default function EPMSApp() {
    const [page, setPage] = useState('Employee');
    const [salaries, setSalaries] = useState([]);
    const [reportData, setReportData] = useState([]);

    // Form States - Adjusted for MySQL Column Names [cite: 27, 28, 29, 30]
    const [empForm, setEmpForm] = useState({ 
        employeeNumber: '', FirstName: '', LastName: '', Position: '', 
        Address: '', Telephone: '', Gender: '', hiredDate: '', DepartementCode: '' 
    });
    
    const [salaryForm, setSalaryForm] = useState({ 
        employeeNumber: '', GrossSalary: 0, TotalDeduction: 0, month: '' 
    });

    useEffect(() => {
        if (page === 'Reports') fetchReport();
        if (page === 'Salary') fetchSalaries();
    }, [page]);

    const fetchReport = async () => {
        try {
            const res = await axios.get(`${API_URL}/reports/payroll`);
            setReportData(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchSalaries = async () => {
        try {
            const res = await axios.get(`${API_URL}/salaries`);
            setSalaries(res.data);
        } catch (err) { console.error(err); }
    };

    const handleEmpSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/employees`, empForm);
            alert("Employee Recorded Successfully");
        } catch (err) { alert("Error recording employee"); }
    };

    const handleSalarySubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/salaries`, salaryForm);
            fetchSalaries();
            alert("Salary Recorded");
        } catch (err) { alert("Error recording salary"); }
    };

    const deleteSalary = async (id) => {
        if(window.confirm("Delete this record?")) {
            await axios.delete(`${API_URL}/salaries/${id}`);
            fetchSalaries();
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            {/* Navigation Menu [cite: 48] */}
            <nav className="bg-blue-700 p-4 text-white flex justify-between items-center shadow-md">
                <h1 className="text-xl font-bold italic">SmartPark EPMS</h1>
                <div className="space-x-6">
                    {['Employee', 'Department', 'Salary', 'Reports', 'Logout'].map(item => (
                        <button key={item} onClick={() => setPage(item)} 
                                className={`font-medium ${page === item ? 'text-yellow-400 underline' : 'hover:text-gray-200'}`}>
                            {item}
                        </button>
                    ))}
                </div>
            </nav>

            <main className="p-8 max-w-5xl mx-auto">
                {/* Employee Form [cite: 27, 55] */}
                {page === 'Employee' && (
                    <form onSubmit={handleEmpSubmit} className="bg-white p-8 rounded-lg shadow-xl grid grid-cols-2 gap-4">
                        <h2 className="col-span-2 text-2xl font-bold text-blue-800 border-b-2 border-blue-100 pb-3 mb-2">Employee Registration</h2>
                        <input className="border p-3 rounded" placeholder="Employee Number" onChange={e => setEmpForm({...empForm, employeeNumber: e.target.value})} />
                        <input className="border p-3 rounded" placeholder="First Name" onChange={e => setEmpForm({...empForm, FirstName: e.target.value})} />
                        <input className="border p-3 rounded" placeholder="Last Name" onChange={e => setEmpForm({...empForm, LastName: e.target.value})} />
                        <input className="border p-3 rounded" placeholder="Position" onChange={e => setEmpForm({...empForm, Position: e.target.value})} />
                        <input className="border p-3 rounded" placeholder="Telephone" onChange={e => setEmpForm({...empForm, Telephone: e.target.value})} />
                        <input className="border p-3 rounded" placeholder="Department Code (e.g., CW)" onChange={e => setEmpForm({...empForm, DepartementCode: e.target.value})} />
                        <button className="col-span-2 bg-blue-600 hover:bg-blue-800 text-white font-bold p-3 rounded transition shadow">Save Employee Details</button>
                    </form>
                )}

                {/* Salary Management (Full CRUD) [cite: 56] */}
                {page === 'Salary' && (
                    <div className="space-y-8">
                        <form onSubmit={handleSalarySubmit} className="bg-white p-8 rounded-lg shadow-lg grid grid-cols-2 gap-4">
                            <h2 className="col-span-2 text-2xl font-bold text-green-700 border-b-2 border-green-100 pb-3 mb-2">Record Monthly Salary</h2>
                            <input className="border p-3 rounded" placeholder="Employee Number" onChange={e => setSalaryForm({...salaryForm, employeeNumber: e.target.value})} />
                            <input className="border p-3 rounded" type="number" placeholder="Gross Salary" onChange={e => setSalaryForm({...salaryForm, GrossSalary: e.target.value})} />
                            <input className="border p-3 rounded" type="number" placeholder="Total Deductions" onChange={e => setSalaryForm({...salaryForm, TotalDeduction: e.target.value})} />
                            <input className="border p-3 rounded" placeholder="Month (e.g., May 2025)" onChange={e => setSalaryForm({...salaryForm, month: e.target.value})} />
                            <button className="col-span-2 bg-green-600 hover:bg-green-700 text-white font-bold p-3 rounded shadow">Generate & Save Salary Record</button>
                        </form>
                        
                        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-500">
                            <h3 className="text-xl font-bold text-gray-700 mb-4 italic">Existing Salary Records</h3>
                            <div className="grid gap-3">
                                {salaries.map(s => (
                                    <div key={s.id} className="flex justify-between items-center bg-gray-50 p-4 rounded border border-gray-200">
                                        <span className="font-semibold text-gray-700">
                                            Emp: {s.employeeNumber} | <span className="text-green-600">Net: {s.NetSalary} RWF</span> | <span className="text-gray-500 italic">{s.month}</span>
                                        </span>
                                        <button onClick={() => deleteSalary(s.id)} className="bg-red-100 text-red-600 px-4 py-1 rounded hover:bg-red-600 hover:text-white transition">
                                            Delete
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Monthly Payroll Report [cite: 63] */}
                {page === 'Reports' && (
                    <div className="bg-white p-8 rounded-lg shadow-2xl border-t-8 border-blue-600">
                        <h2 className="text-2xl font-black text-center text-gray-800 mb-6 uppercase tracking-widest">Employee Payroll Report</h2>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-blue-600 text-white">
                                    <th className="p-4 border">First Name</th>
                                    <th className="p-4 border">Last Name</th>
                                    <th className="p-4 border">Position</th>
                                    <th className="p-4 border">Department</th>
                                    <th className="p-4 border text-right">Net Salary (RWF)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map((r, i) => (
                                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                                        <td className="p-4 border">{r.FirstName}</td>
                                        <td className="p-4 border">{r.LastName}</td>
                                        <td className="p-4 border">{r.Position}</td>
                                        <td className="p-4 border">{r.Departement}</td>
                                        <td className="p-4 border text-right font-bold text-green-700">{r.NetSalary.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}