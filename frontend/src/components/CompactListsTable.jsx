import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import "./management.css";

export default function CompactListsTable({ lists, onOpen, onRename, onDelete }) {
    return (
        <div className="management-table-wrap">
            <Table className="management-table" aria-label="My Lists">
                <TableHeader>
                    <TableRow>
                        <TableHead scope="col">List</TableHead>
                        <TableHead scope="col">Items</TableHead>
                        <TableHead scope="col">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {lists.map((list) => (
                        <TableRow key={list.id}>
                            <th scope="row">{list.name}</th>
                            <TableCell>{list.items.length}</TableCell>
                            <TableCell>
                                <div className="management-row-actions">
                                    <button type="button" className="management-button" onClick={() => onOpen(list.id)} aria-label={`Open ${list.name}`}>Open</button>
                                    {!list.isDefault && (
                                        <>
                                            <button type="button" className="management-button" onClick={() => onRename(list)} aria-label={`Rename ${list.name}`}>Rename</button>
                                            <button type="button" className="management-button" onClick={() => onDelete(list)} aria-label={`Delete ${list.name}`}>Delete</button>
                                        </>
                                    )}
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
