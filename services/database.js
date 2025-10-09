import API from "./api.js";

const PROJECT_ID = process.env.PROJECT_ID;

export const createTable = (dbConfig, aToken) => {
  return API.post(
    `/database/${PROJECT_ID}/create-table`,
    {
      tableName: dbConfig.tableName,
      description: dbConfig.description ?? null,
      columns: dbConfig.columns,
    },
    {
      headers: {
        Authorization: `Bearer ${aToken}`,
      },
    }
  );
};

export const insert = (tableName, records, accessToken) => {
  return API.post(
    `/database/${PROJECT_ID}/insert`,
    {
      tableName,
      records,
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
};

export const deleteFromTable = (
  tableName,
  idColumn = "_id",
  idValue,
  accessToken
) => {
  return API.delete(`/database/${PROJECT_ID}/delete`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    data: {
      tableName,
      idColumn,
      idValue,
    },
  });
};
