import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import dayjs from "dayjs";
import { ChevronsRightLeft } from 'lucide-react';

export default function Pets() {

    const [pets, setPets] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPet, setEditingPet] = useState(null);
    
    const [formData, setFormData] = useState({
        name: "",
        species: "",
        breed: "",
        age: "",
        gender: "",
        owner_name: "",
        owner_contact: "",
        vaccinated: false,
        vaccination_date: "",
        notes: "",
        image: null
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value
        });
    };

    const handleSubmit = () => {
        onSave(formData);
        setFormData({
        name: "",
        species: "",
        breed: "",
        age: "",
        gender: "",
        owner_name: "",
        owner_contact: "",
        vaccinated: false,
        vaccination_date: "",
        notes: ""
        });
        onClose();
    };

    const handleEdit = (pet) => {
        setFormData({
            name: pet.name ?? "",
            species: pet.species ?? "",
            breed: pet.breed ?? "",
            owner_name: pet.owner_name ?? "",
            owner_contact: pet.owner_contact ?? "",
            vaccinated: pet.vaccinated ?? false,
            vaccination_date: pet.vaccination_date ?? "",
            notes: pet.notes ?? "",
        });
        setEditingPet(pet.id); // Track which pet is being edited
        setShowModal(true);
    };


    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [perPage, setPerPage] = useState(10);

    const BASE_URL = import.meta.env.VITE_API_BASE_URL;

    useEffect(() => {
        fetchPets(currentPage, perPage);
    }, [currentPage, perPage]);

    const fetchPets = async (page = 1, perPage = 10) => {
        setLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/pets/list?page=${page}&per_page=${perPage}`);
            const data = await res.json();

            // Assuming API returns { data: [...], total: number, current_page: number, last_page: number }
            setPets(data.data);
            setTotalPages(data.last_page || 1);
            setCurrentPage(data.current_page || 1);
        } catch (error) {
            console.error("Error fetching pets:", error);
        }
        setLoading(false);
    };


    const filteredPets = pets.filter((pet) =>
        pet.name.toLowerCase().includes(search.toLowerCase())
    );

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this pet?")) return;
    
        const token = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

        await fetch(`${BASE_URL}/pets/${id}`, {
            headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": token  },
            method: "DELETE",
        });

        fetchPets();
    };

    const handleFileChange = (e) => {
        setFormData({
            ...formData,
            image: e.target.files[0]
        });
    };
    
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Pets
                </h2>
            }
        >
            <Head title="Pets" />

            <div className="p-4 md:p-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Pets</CardTitle>
                        <div className="flex gap-2">
                        <Input
                            placeholder="Search pet..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-[200px]"
                        />
                        <Button onClick={fetchPets}>Refresh</Button>
                        <Button onClick={() => {
                            setEditingPet(null);  // clear any existing pet to create new
                            setShowModal(true);   // open modal form
                        }}>New Pet</Button>
                        </div>

                         {/* Modal */}
                            {showModal && (
                                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                    <div className="bg-white p-4 rounded-lg shadow-lg z-50 w-full max-w-md">
                                        <h3 className="text-lg font-bold mb-4">{editingPet ? "Update Pet" : "Add Pet"}</h3>

                                        {/* Form State */}
                                        <form
                                            onSubmit={async (e) => {
                                                e.preventDefault();
                                                try {
                                                    const url = editingPet 
                                                        ? `${BASE_URL}/pets/${editingPet}` 
                                                        : `${BASE_URL}/pets`;

                                                    const token = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

                                                    const formPayload = new FormData();
                                                    formPayload.append('_token', token);

                                                    if (editingPet) {
                                                        formPayload.append('_method', 'PUT'); // Laravel way to fake PUT via POST
                                                    }

                                                    // Append all text fields
                                                    Object.keys(formData).forEach((key) => {
                                                        if (key !== 'image') {
                                                             if (key === "vaccinated") {
                                                                formPayload.append(key, formData[key] ? 1 : 0);
                                                            } else {
                                                                formPayload.append(key, formData[key]);
                                                            }
                                                        }
                                                    });

                                                    // Append image separately
                                                    if (formData.image instanceof File) {
                                                        formPayload.append('image', formData.image);
                                                    }

                                                    // Debug to see what's actually inside
                                                    for (let [key, value] of formPayload.entries()) {
                                                        console.log(key, value);
                                                    }

                                                    const res = await fetch(url, {
                                                        method: "POST", // Always POST when sending FormData with Laravel _method
                                                        body: formPayload
                                                    });
                                                    if (!res.ok) throw new Error("Failed to save pet");
                                                    alert("Pet saved successfully!");
                                                    setShowModal(false);
                                                    setFormData({
                                                        name: "",
                                                        species: "",
                                                        breed: "",
                                                        age: "",
                                                        gender: "",
                                                        owner_name: "",
                                                        owner_contact: "",
                                                        vaccinated: false,
                                                        vaccination_date: "",
                                                        notes: "",
                                                        image: null
                                                    });
                                                    fetchPets(); // refresh table
                                                } catch (error) {
                                                    console.error(error);
                                                    alert("Error saving pet.");
                                                }
                                            }}
                                        >
                                            {/* Pet Name */}
                                            <input
                                                type="text"
                                                name="name"
                                                placeholder="Pet Name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                                required
                                            />

                                            {/* Species */}
                                            <input
                                                type="text"
                                                name="species"
                                                placeholder="Species"
                                                value={formData.species}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                                required
                                            />

                                            {/* Breed */}
                                            <input
                                                type="text"
                                                name="breed"
                                                placeholder="Breed"
                                                value={formData.breed}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                            />

                                            {/* Age */}
                                            <input
                                                type="number"
                                                name="age"
                                                placeholder="Age"
                                                value={formData.age}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                            />

                                            {/* Gender */}
                                            <select
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="unknown">Unknown</option>
                                            </select>

                                            {/* Owner Name */}
                                            <input
                                                type="text"
                                                name="owner_name"
                                                placeholder="Owner Name"
                                                value={formData.owner_name}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                                required
                                            />

                                            {/* Owner Contact */}
                                            <input
                                                type="text"
                                                name="owner_contact"
                                                placeholder="Owner Contact"
                                                value={formData.owner_contact}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                            />

                                            {/* Vaccinated */}
                                            <select
                                                name="vaccinated"
                                                value={formData.vaccinated}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                            >
                                                <option value="">Vaccinated?</option>
                                                <option value="Yes">Yes</option>
                                                <option value="No">No</option>
                                            </select>

                                            {/* Vaccination Date */}
                                            <input
                                                type="date"
                                                name="vaccination_date"
                                                value={formData.vaccination_date}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                            />

                                            {/* Notes */}
                                            <textarea
                                                name="notes"
                                                placeholder="Notes"
                                                value={formData.notes}
                                                onChange={handleChange}
                                                className="border w-full p-2 mb-3 rounded"
                                                rows="3"
                                            ></textarea>

                                            <div>
                                                <label className="block mb-1">Pet Image</label>
                                                <input
                                                    type="file"
                                                    name="image"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                />
                                            </div>

                                            {/* Buttons */}
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowModal(false)}
                                                    className="px-4 py-2 bg-gray-400 text-white rounded"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="px-4 py-2 bg-blue-600 text-white rounded"
                                                >
                                                    {editingPet ? "Update" : "Save"}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                    </CardHeader>

                    <CardContent>
                        {loading ? (
                            <Skeleton className="h-[300px] w-full" />
                        ) : (
                            <>
                            {/* Per Page Selector */}
                            <div className="flex justify-end mb-2">
                                <label htmlFor="perPage" className="mr-2 self-center text-sm">
                                Display per page:
                                </label>
                                <select
                                id="perPage"
                                value={perPage}
                                onChange={(e) => {
                                    setPerPage(Number(e.target.value));
                                    setCurrentPage(1); // Reset to page 1 on perPage change
                                }}
                                className="border rounded px-2 py-1"
                                >
                                {[5, 10, 20, 50].map((num) => (
                                    <option key={num} value={num}>
                                    {num}
                                    </option>
                                ))}
                                </select>
                            </div>

                            <Table>
                                <TableHeader>
                                <TableRow>
                                    <TableHead>Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Species</TableHead>
                                    <TableHead>Breed</TableHead>
                                    <TableHead>Owner</TableHead>
                                    <TableHead>Registered At</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                                </TableHeader>
                                <TableBody>
                                {filteredPets.length > 0 ? (
                                    filteredPets.map((pet) => (
                                    <TableRow key={pet.id}>
                                        <TableCell>
                                            {pet.image ? (
                                                <img
                                                    src={`${BASE_URL}/storage/${pet.image}`}
                                                    alt={pet.name}
                                                    className="h-12 w-12 object-cover rounded"
                                                />
                                            ) : (
                                                "No image"
                                            )}
                                        </TableCell>
                                        <TableCell>{pet.name}</TableCell>
                                        <TableCell>{pet.species}</TableCell>
                                        <TableCell>{pet.breed}</TableCell>
                                        <TableCell>{pet.owner_name}</TableCell>
                                        <TableCell>
                                        {new Date(pet.created_at).toLocaleString("en-US", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        })}
                                        </TableCell>
                                        <TableCell>
                                            <button
                                                className="px-2 py-1 text-white bg-blue-500 rounded hover:bg-blue-600"
                                                onClick={() => handleEdit(pet)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="px-2 py-1 ml-2 text-white bg-red-500 rounded hover:bg-red-600"
                                                onClick={() => handleDelete(pet.id)}
                                            >
                                                Delete
                                            </button>
                                        </TableCell>
                                    </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                    <TableCell colSpan={6} className="text-center">
                                        No pets found.
                                    </TableCell>
                                    </TableRow>
                                )}
                                </TableBody>
                            </Table>

                            {/* Pagination Controls */}
                            <div className="flex justify-between items-center mt-4">
                                <button
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                disabled={currentPage === 1}
                                className="btn btn-sm"
                                >
                                Previous
                                </button>
                                <span>
                                Page {currentPage} of {totalPages}
                                </span>
                                <button
                                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="btn btn-sm"
                                >
                                Next
                                </button>
                            </div>
                            </>
                        )}
                        </CardContent>


                </Card>
            </div>

        </AuthenticatedLayout>
    );
}
