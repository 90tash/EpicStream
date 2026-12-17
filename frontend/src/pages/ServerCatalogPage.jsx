import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { WATCH_PROVIDERS } from "../utils/watchProviders";
import "../components/management.css";

const columns = ["#", "Server", "Provider ID", "Recommended", "Ads", "Sandbox"];
const rows = WATCH_PROVIDERS.map(({ id, name, rec, ads, sandbox }, index) => [
    index + 1, name, id, rec ? "Yes" : "No", ads ? "Yes" : "No", sandbox === false ? "Off" : "On",
]);

export default function ServerCatalogPage() {
    const [query, setQuery] = useState("");
    const term = query.trim().toLowerCase();
    const matches = rows.filter(([, name, id]) => name.toLowerCase().includes(term) || id.toLowerCase().includes(term));

    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = "Embed Servers - EpicStream";
        return () => { document.title = "EpicStream"; };
    }, []);

    return (
        <main className="browse-page">
            <h1>Embed Servers</h1>
            <label className="server-catalog-search">
                Search by server name or provider ID
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <p className="server-catalog-count" role="status">{matches.length} of {rows.length} servers</p>
            <div className="management-table-wrap">
                <Table className="management-table" aria-label="Embed servers in Watch menu order">
                    <TableHeader>
                        <TableRow>
                            {columns.map((column) => <TableHead key={column} scope="col">{column}</TableHead>)}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {matches.map(([position, name, id, recommended, ads, sandbox]) => (
                            <TableRow key={id}>
                                <TableCell>{position}</TableCell>
                                <th scope="row">{name}</th>
                                <TableCell>{id}</TableCell>
                                <TableCell>{recommended}</TableCell>
                                <TableCell>{ads}</TableCell>
                                <TableCell>{sandbox}</TableCell>
                            </TableRow>
                        ))}
                        {matches.length === 0 && (
                            <TableRow><TableCell colSpan={columns.length}>No matching servers.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </main>
    );
}
