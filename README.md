# SECE Global Connect

Static website (HTML, CSS, JavaScript). No build step.

Run locally:  python3 -m http.server 8000   then open http://localhost:8000
Deploy: upload the folder to any web host. For the kiosk, open the site full screen in Chrome and add ?kiosk=1 to the address.

Data: js/qs-data.js holds the 1,504 QS 2027 universities and the SECE course mapping from the supplied workbook.
Institutional records (MoUs, mobility, events, internships, reports, stories, enquiries) are empty until entered in the Administrator area (footer link).
They are stored in the browser. Before going live, add a server login and database so data is shared and roles are enforced.
SECE logo and campus photos load from sece.ac.in. Copy them into the folder if the kiosk will be offline.
