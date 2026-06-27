import prisma from '../../prisma/client.js';

export const getAnnouncements = async (req, res) => {
  const { search, sort = 'newest', page = 1 } = req.query;
  const currentPage = Number(page);
  const perPage = 10;
  const skip = (currentPage - 1) * perPage;

  const where = {};
  if (search && search !== '') {
    where.titleLower = { contains: search.toLowerCase() };
  }

  const orderBy = {
    createdAt: sort === 'oldest' ? 'asc' : 'desc'
  };

  const [total, data] = await Promise.all([
    prisma.announcement.count({ where }),
    prisma.announcement.findMany({
      where,
      orderBy,
      skip,
      take: perPage
    })
  ]);

  const totalPages = Math.ceil(total / perPage) || 1;

  res.json({
    data,
    pagination: {
      total,
      page: currentPage,
      totalPages,
      perPage
    }
  });
};

export const getAnnouncementById = async (req, res) => {
  const id = Number(req.params.id);

  const announcement = await prisma.announcement.findUniqueOrThrow({
    where: { id }
  });

  res.json(announcement);
};

export const createAnnouncement = async (req, res) => {
  const { title, description, price, category, contactInfo } = req.body;

  const announcement = await prisma.announcement.create({
    data: {
      title,
      titleLower: title.toLowerCase(),
      description,
      price,
      category,
      contactInfo
    }
  });

  res.status(201).json(announcement);
};

export const updateAnnouncement = async (req, res) => {
  const id = Number(req.params.id);
  const { title, ...rest } = req.body;

  const data = { ...rest };
  if (title !== undefined) {
    data.title = title;
    data.titleLower = title.toLowerCase();
  }

  const announcement = await prisma.announcement.update({
    where: { id },
    data
  });

  res.json(announcement);
};

export const deleteAnnouncement = async (req, res) => {
  const id = Number(req.params.id);

  await prisma.announcement.delete({
    where: { id }
  });

  res.status(204).end();
};
