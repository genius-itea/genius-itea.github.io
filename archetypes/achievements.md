---
# The title of the Achievement
title: '{{ replace .File.ContentBaseName "-" " " | title }}'
# The date of the Achievement. This defines the main sorting of the list. Possibly it will be used to group the achievements into yearly groups
# Use format yyyy-mm-dd here.
date: '{{ .Date }}'
draft: false
params:
    authors:
        - Gröpler, R.
        # - Author 2
        # - Author 3
        # - Author 4
    link: " <URL to paper, repository, post, …>"
    summary: "<One or two sentences for the card.>"
    partners: []    # folder names under content/partners/
    usecases: []    # to be defined with the use cases

# type 	publication, thesis, tool, service, dataset, open-source, award, talk, event, press
# impact 	dissemination, exploitation, standardisation
# sdlc 	requirements, design, code, testing, maintenance, cross-cutting

#type: []        # what it is
impact: []      # ITEA category
#sdlc: []        # SDLC phase(s)

---

