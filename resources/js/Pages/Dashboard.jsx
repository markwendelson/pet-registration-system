import React, { useState } from "react";
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Dashboard() {
    const [selectedYear, setSelectedYear] = useState("2025");
    const { total_pets, total_owners, vaccinated_count, unvaccinated_count, recent_registrations, barData } = usePage().props;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Dashboard
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="p-4 md:p-8">

                {/* Cards Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                    <CardHeader>
                        <CardTitle>Total Pets</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{total_pets}</p>
                    </CardContent>
                    </Card>

                    <Card>
                    <CardHeader>
                        <CardTitle>Registered Owners</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{total_owners}</p>
                    </CardContent>
                    </Card>

                    <Card>
                    <CardHeader>
                        <CardTitle>Vaccinated Pets</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{vaccinated_count}</p>
                    </CardContent>
                    </Card>

                    <Card>
                    <CardHeader>
                        <CardTitle>Unaccinated Pets</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{unvaccinated_count}</p>
                    </CardContent>
                    </Card>
                </div>

                {/* Table Section */}
                <div className="mt-8">
                    <div className="grid gap-6 md:grid-cols-2 sm:grid-cols-1">

                    <Card>
                    <CardHeader>
                        <CardTitle>Recent Registrations</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                        <table className="min-w-full text-sm text-left">
                            <thead>
                            <tr className="border-b">
                                <th className="p-3 font-medium">Pet Name</th>
                                <th className="p-3 font-medium">Owner</th>
                                <th className="p-3 font-medium">Date Registered</th>
                            </tr>
                            </thead>
                            <tbody>
                                 {recent_registrations.map((pet) => (
                                    <tr className="border-b">
                                        <td className="p-3">{pet.name}</td>
                                        <td className="p-3">{pet.owner_name}</td>
                                        <td className="p-3"> {new Date(pet.created_at).toLocaleString("en-US", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        })}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                    </CardContent>
                    </Card>
                    {/* Bar Chart */}
                        <Card>
                        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <CardTitle>Monthly Pet Registrations</CardTitle>
                            <Select
                                value={selectedYear}
                                onValueChange={(value) => setSelectedYear(value)}
                                side="left" align="start"
                            >
                                <SelectTrigger className="w-[100px]">
                                    <SelectValue placeholder="Select Year" />
                                </SelectTrigger>
                                <SelectContent>
                                    {[2025].map((year) => (
                                    <SelectItem key={year} value={String(year)}>
                                        {year}
                                    </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </CardHeader>
                        <CardContent className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="pets" fill="#8884d8" />
                            </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
