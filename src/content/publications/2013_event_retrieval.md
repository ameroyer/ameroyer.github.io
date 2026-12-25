---
title: "Event Retrieval in Large Video Databases"
paperurl: "/files/Stage_2013_Rapport_Royer.pdf"
year: 2013
selected: false
authors: '<span class="first_author">Amélie Royer</span>, supervised by Hervé Jégou and Teddy Furon'
venue: "Internship report, Inria Rennes (Texmex team)"
short: "Internship report"
teaser: "thumbs/papers/event_retrieval.webp"
---

Given a query video of a particular event, the goal is to find every video of that same event in a large database. This needs an accurate way to compare videos, but also a compact representation and reasonable computation times.

The report first studies two existing approaches: one only uses the visual aspect of the videos, the other also uses the chronological order of the frames. It then introduces a third method with a more compact description, which permutes the frame descriptors before summing them and compares videos in the Fourier domain. It yields similar results with a lower memory usage and comparison time, but its parameters require fine tuning.
