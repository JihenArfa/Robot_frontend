import React, { useEffect, useState } from 'react';
import { FaTrashAlt, FaChevronLeft, FaChevronRight, FaCalendarAlt } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './GestionUtilisateurs.css';
import BASE_URL from './config';

function HistoriqueRobot() {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [filterDate, setFilterDate] = useState(null);
  const [pdfExportChoice, setPdfExportChoice] = useState('');

  const commandesParPage = 5;

  const fetchCommandes = () => {
    fetch(`${BASE_URL}/api/robot/commandes`)
      .then(res => {
        if (!res.ok) throw new Error('Erreur réseau');
        return res.json();
      })
      .then(data => {
        setCommandes(data);
        setLoading(false);
        setError(null);
      })
      .catch(() => {
        setError('Erreur lors du chargement des commandes');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCommandes();
    const interval = setInterval(fetchCommandes, 5000);
    return () => clearInterval(interval);
  }, []);

  const commandesFiltrees = commandes.filter(cmd => {
    if (!filterDate) return true;
    return new Date(cmd.timestamp).toDateString() === new Date(filterDate).toDateString();
  });

  const totalPages = Math.max(1, Math.ceil(commandesFiltrees.length / commandesParPage));
  const commandesAffichees = commandesFiltrees.slice(
    (currentPage - 1) * commandesParPage,
    currentPage * commandesParPage
  );

  const toggleSelect = (id) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === commandes.length && commandes.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(commandes.map(cmd => cmd.id)));
    }
  };

  const deleteCommande = (id) => {
    if (!window.confirm('Voulez-vous supprimer cette commande ?')) return;
    fetch(`${BASE_URL}/api/robot/commandes/${id}`, { method: 'DELETE' })
      .then(res => {
        if (res.status === 204) {
          setCommandes(prev => prev.filter(cmd => cmd.id !== id));
          setSelectedIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(id);
            return newSet;
          });
        } else {
          alert('Erreur lors de la suppression');
        }
      });
  };

  const deleteAll = () => {
    if (!window.confirm('Voulez-vous supprimer toutes les commandes ?')) return;
    fetch(`${BASE_URL}/api/robot/commandes/all`, { method: 'DELETE' })
      .then(res => {
        if (res.status === 204) {
          setCommandes([]);
          setSelectedIds(new Set());
        } else {
          alert('Erreur lors de la suppression');
        }
      });
  };

  const goToPrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const goToNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const generatePDFWithData = (dataToExport) => {
    const doc = new jsPDF('p', 'pt');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const title = 'Historique des commandes';
    const exportDate = `Exporté le : ${new Date().toLocaleString()}`;
    const columns = ["Date & Heure", "Topic", "Valeur"];
    const rows = dataToExport.map(cmd => [
      new Date(cmd.timestamp).toLocaleString(),
      cmd.topic,
      cmd.valeur
    ]);

    const bleuVif = [58, 83, 155];
    const bleuClair = [126, 170, 255];
    const blanc = [255, 255, 255];
    const grisClair = [245, 245, 245];

    const header = () => {
      doc.setFontSize(20);
      doc.setTextColor(...bleuVif);
      doc.setFont('helvetica', 'bold');
      doc.text(title, 40, 40);

      doc.setFontSize(11);
      doc.setTextColor(40, 40, 40);
      doc.setFont('helvetica', 'normal');
      doc.text(exportDate, 40, 60);

      doc.setDrawColor(...bleuClair);
      doc.setLineWidth(1);
      doc.line(40, 70, pageWidth - 40, 70);
    };

    const footer = (data) => {
      const str = `Page ${data.pageNumber} / ${data.pageCount}`;
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.setFont('helvetica', 'italic');
      doc.text(str, pageWidth / 2, pageHeight - 30, { align: 'center' });
    };

    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 80,
      margin: { left: 40, right: 40 },
      styles: {
        fontSize: 11,
        cellPadding: 6,
        font: 'helvetica',
        textColor: [40, 40, 40],
      },
      headStyles: {
        fillColor: bleuClair,
        textColor: blanc,
        fontStyle: 'bold',
        halign: 'center'
      },
      bodyStyles: {
        fillColor: blanc,
      },
      alternateRowStyles: {
        fillColor: grisClair,
      },
      didDrawPage: (data) => {
        header();
        footer(data);
      },
      pageBreak: 'auto',
    });

    doc.save('historique_commandes.pdf');
  };

  const handlePdfExportChange = (e) => {
    const value = e.target.value;
    setPdfExportChoice(value);

    if (value === 'all') {
      generatePDFWithData(commandes);
    } else if (value === 'filtered') {
      generatePDFWithData(commandesFiltrees);
    }

    setPdfExportChoice('');
  };

  return (
    <div className="historique-robot-container fade-in">
      <header className="historique-robot-header">
        <div className="search-bar-container">
          <FaCalendarAlt className="calendar-icon" />
          <DatePicker
            selected={filterDate}
            onChange={(date) => {
              setFilterDate(date);
              setCurrentPage(1);
            }}
            placeholderText="Filtrer par date"
            dateFormat="dd/MM/yyyy"
            isClearable
            className="datepicker-input"
          />
        </div>
      </header>

      <div className="selection-toolbar">
        <div className="selection-left">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={selectedIds.size === commandes.length && commandes.length > 0}
              onChange={toggleSelectAll}
              className="small-checkbox"
            />
            <span>Tout sélectionner</span>
          </label>

          <FaTrashAlt
            onClick={deleteAll}
            className="btn-supprimer"
            title="Supprimer tous les historiques"
            role="button"
            tabIndex={0}
          />
        </div>

        <div className="pdf-export-container">
          <select
            className="pdf-export-selector"
            value={pdfExportChoice}
            onChange={handlePdfExportChange}
            aria-label="Choisir le type d'export PDF"
          >
            <option value="">📄 Exporter en PDF</option>
            <option value="all">Exporter tout l'historique</option>
            <option value="filtered" disabled={!filterDate}>Exporter historique filtré</option>
          </select>
        </div>
      </div>

      {loading && <p className="message">Chargement...</p>}
      {error && <p className="message error">{error}</p>}
      {!loading && commandesFiltrees.length === 0 && (
        <p className="message">Aucune commande trouvée pour cette date.</p>
      )}

      {!loading && commandesFiltrees.length > 0 && (
        <>
          <div className="table-scroll-container">
            <table className="table-utilisateurs">
              <thead>
                <tr>
                  <th></th>
                  <th>Date & Heure</th>
                  <th>Topic</th>
                  <th>Valeur</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {commandesAffichees.map(cmd => (
                  <tr key={cmd.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(cmd.id)}
                        onChange={() => toggleSelect(cmd.id)}
                      />
                    </td>
                    <td>{new Date(cmd.timestamp).toLocaleString()}</td>
                    <td>{cmd.topic}</td>
                    <td>{cmd.valeur}</td>
                    <td>
                      <FaTrashAlt
                        onClick={() => deleteCommande(cmd.id)}
                        className="btn-supprimer"
                        title="Supprimer"
                        role="button"
                        tabIndex={0}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <FaChevronLeft
              className={`pagination-arrow-icon ${currentPage === 1 ? 'disabled' : ''}`}
              onClick={goToPrevious}
              title="Page précédente"
              role="button"
            />
            <span className="pagination-info">
              Page {currentPage} / {totalPages}
            </span>
            <FaChevronRight
              className={`pagination-arrow-icon ${currentPage === totalPages ? 'disabled' : ''}`}
              onClick={goToNext}
              title="Page suivante"
              role="button"
            />
          </div>
        </>
      )}
    </div>
  );
}

export default HistoriqueRobot;